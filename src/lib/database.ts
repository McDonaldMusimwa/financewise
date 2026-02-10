// Database configuration for Cloudflare D1
import './polyfills' // Import process polyfill for Cloudflare Workers

// D1 Type definitions
interface D1Database {
  prepare(query: string): D1PreparedStatement
  exec(query: string): D1Result
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>
}

interface D1PreparedStatement {
  bind(...values: any[]): D1PreparedStatement
  first<T = any>(): Promise<T | null>
  run(): Promise<D1Result>
  all<T = any>(): Promise<D1Result<T>>
}

interface D1Result<T = any> {
  results?: T[]
  success: boolean
  meta: {
    last_row_id?: number
    changes?: number
    served_by?: string
    duration?: number
  }
}

// Get database instance - in production this will be injected by Cloudflare Workers
// In development, we'll use a local D1 database
let db: D1Database | null = null

export function getDatabase(): D1Database {
  if (!db) {
    // In production, this will be the D1 binding from wrangler.toml
    // In development, you can use wrangler dev for local D1
    if (typeof globalThis !== 'undefined' && 'DB' in globalThis) {
      db = (globalThis as any).DB as D1Database
    } else if (typeof globalThis !== 'undefined' && 'env' in globalThis && (globalThis as any).env?.DB) {
      // Alternative access pattern for Cloudflare Workers
      db = (globalThis as any).env.DB as D1Database
    } else {
      // Fallback for local development - you'll need to run with wrangler dev
      throw new Error('D1 Database not available. Make sure to run with wrangler dev or deploy to Cloudflare.')
    }
  }
  return db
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
  getByUserId: async (userId: string): Promise<Statement[]> => {
    const db = getDatabase()
    const result = await db.prepare('SELECT * FROM statements WHERE user_id = ? ORDER BY upload_date DESC')
      .bind(userId)
      .all<Statement>()
    return result.results || []
  },

  getById: async (id: number): Promise<Statement | null> => {
    const db = getDatabase()
    const result = await db.prepare('SELECT * FROM statements WHERE id = ?')
      .bind(id)
      .first<Statement>()
    return result
  },

  create: async (statement: Omit<Statement, 'id' | 'upload_date' | 'total_transactions' | 'status'>): Promise<number> => {
    const db = getDatabase()
    const result = await db.prepare(`
      INSERT INTO statements (user_id, file_name, file_url, bank_name, statement_period)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      statement.user_id,
      statement.file_name,
      statement.file_url,
      statement.bank_name,
      statement.statement_period
    ).run()
    
    return result.meta.last_row_id || 0
  },

  updateStatus: async (id: number, status: string, totalTransactions?: number): Promise<void> => {
    const db = getDatabase()
    if (totalTransactions !== undefined) {
      await db.prepare('UPDATE statements SET status = ?, total_transactions = ? WHERE id = ?')
        .bind(status, totalTransactions, id)
        .run()
    } else {
      await db.prepare('UPDATE statements SET status = ? WHERE id = ?')
        .bind(status, id)
        .run()
    }
  }
}

export const transactionQueries = {
  getByStatementId: async (statementId: number): Promise<Transaction[]> => {
    const db = getDatabase()
    const result = await db.prepare('SELECT * FROM transactions WHERE statement_id = ? ORDER BY transaction_date DESC')
      .bind(statementId)
      .all<Transaction>()
    return result.results || []
  },

  getByUserId: async (userId: string, limit?: number): Promise<Transaction[]> => {
    const db = getDatabase()
    const query = limit 
      ? 'SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC LIMIT ?'
      : 'SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC'
    
    const statement = db.prepare(query)
    const boundStatement = limit 
      ? statement.bind(userId, limit)
      : statement.bind(userId)
    
    const result = await boundStatement.all<Transaction>()
    return result.results || []
  },

  create: async (transaction: Omit<Transaction, 'id' | 'created_at'>): Promise<number> => {
    const db = getDatabase()
    const result = await db.prepare(`
      INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      transaction.statement_id,
      transaction.user_id,
      transaction.transaction_date,
      transaction.description,
      transaction.amount,
      transaction.balance,
      transaction.category
    ).run()
    
    return result.meta.last_row_id || 0
  },

  bulkCreate: async (transactions: Omit<Transaction, 'id' | 'created_at'>[]): Promise<void> => {
    const db = getDatabase()
    
    // Prepare statements for batch execution
    const statements = transactions.map(txn => 
      db.prepare(`
        INSERT INTO transactions (statement_id, user_id, transaction_date, description, amount, balance, category)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        txn.statement_id,
        txn.user_id,
        txn.transaction_date,
        txn.description,
        txn.amount,
        txn.balance,
        txn.category
      )
    )
    
    // Execute batch
    await db.batch(statements)
  },

  getCategoryAggregation: async (statementId: number): Promise<Array<{
    category: string
    count: number
    total: number
    average: number
  }>> => {
    const db = getDatabase()
    const result = await db.prepare(`
      SELECT 
        category,
        COUNT(*) as count,
        SUM(amount) as total,
        AVG(amount) as average
      FROM transactions
      WHERE statement_id = ? AND category IS NOT NULL
      GROUP BY category
      ORDER BY total DESC
    `).bind(statementId).all<{
      category: string
      count: number
      total: number
      average: number
    }>()
    
    return result.results || []
  }
}
