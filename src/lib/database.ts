import Database from 'better-sqlite3'
import { join } from 'path'

let db: Database.Database | null = null

export function getDatabase() {
  if (!db) {
    const dbPath = join(process.cwd(), 'data', 'bankstatements.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    initializeDatabase(db)
  }
  return db
}

function initializeDatabase(database: Database.Database) {
  // Statements table
  database.exec(`
    CREATE TABLE IF NOT EXISTS statements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      bank_name TEXT,
      statement_period TEXT,
      total_transactions INTEGER DEFAULT 0,
      status TEXT DEFAULT 'processing'
    )
  `)

  // Transactions table
  database.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      statement_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      transaction_date DATE NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      balance REAL,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (statement_id) REFERENCES statements(id) ON DELETE CASCADE
    )
  `)

  // Create indexes
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_statements_user ON statements(user_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_statement ON transactions(statement_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);
  `)
}

export interface Statement {
  id: number
  user_id: string
  file_name: string
  file_url: string
  upload_date: string
  bank_name: string | null
  statement_period: string | null
  total_transactions: number
  status: string
}

export interface Transaction {
  id: number
  statement_id: number
  user_id: string
  transaction_date: string
  description: string
  amount: number
  balance: number | null
  category: string | null
  created_at: string
}

export const statementQueries = {
  getByUserId: (userId: string): Statement[] => {
    const db = getDatabase()
    return db.prepare('SELECT * FROM statements WHERE user_id = ? ORDER BY upload_date DESC').all(userId) as Statement[]
  },

  getById: (id: number): Statement | undefined => {
    const db = getDatabase()
    return db.prepare('SELECT * FROM statements WHERE id = ?').get(id) as Statement | undefined
  },

  create: (statement: Omit<Statement, 'id' | 'upload_date' | 'total_transactions' | 'status'>) => {
    const db = getDatabase()
    const result = db.prepare(`
      INSERT INTO statements (user_id, file_name, file_url, bank_name, statement_period)
      VALUES (?, ?, ?, ?, ?)
    `).run(statement.user_id, statement.file_name, statement.file_url, statement.bank_name, statement.statement_period)
    return result.lastInsertRowid as number
  },

  updateStatus: (id: number, status: string, totalTransactions?: number) => {
    const db = getDatabase()
    if (totalTransactions !== undefined) {
      db.prepare('UPDATE statements SET status = ?, total_transactions = ? WHERE id = ?').run(status, totalTransactions, id)
    } else {
      db.prepare('UPDATE statements SET status = ? WHERE id = ?').run(status, id)
    }
  }
}

export const transactionQueries = {
  getByStatementId: (statementId: number): Transaction[] => {
    const db = getDatabase()
    return db.prepare('SELECT * FROM transactions WHERE statement_id = ? ORDER BY transaction_date DESC').all(statementId) as Transaction[]
  },

  getByUserId: (userId: string, limit?: number): Transaction[] => {
    const db = getDatabase()
    const query = limit 
      ? 'SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC LIMIT ?'
      : 'SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC'
    return limit 
      ? db.prepare(query).all(userId, limit) as Transaction[]
      : db.prepare(query).all(userId) as Transaction[]
  },

  create: (transaction: Omit<Transaction, 'id' | 'created_at'>) => {
    const db = getDatabase()
    const result = db.prepare(`
      INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      transaction.statement_id,
      transaction.user_id,
      transaction.transaction_date,
      transaction.description,
      transaction.amount,
      transaction.balance,
      transaction.category
    )
    return result.lastInsertRowid as number
  },

  bulkCreate: (transactions: Omit<Transaction, 'id' | 'created_at'>[]) => {
    const db = getDatabase()
    const insert = db.prepare(`
      INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)

    const insertMany = db.transaction((txns: Omit<Transaction, 'id' | 'created_at'>[]) => {
      for (const txn of txns) {
        insert.run(
          txn.statement_id,
          txn.user_id,
          txn.transaction_date,
          txn.description,
          txn.amount,
          txn.balance,
          txn.category
        )
      }
    })

    insertMany(transactions)
  },

  getCategoryAggregation: (statementId: number): Array<{
    category: string
    count: number
    total: number
    average: number
  }> => {
    const db = getDatabase()
    return db.prepare(`
      SELECT 
        category,
        COUNT(*) as count,
        SUM(amount) as total,
        AVG(amount) as average
      FROM transactions
      WHERE statement_id = ? AND category IS NOT NULL
      GROUP BY category
      ORDER BY total DESC
    `).all(statementId) as Array<{
      category: string
      count: number
      total: number
      average: number
    }>
  }
}
