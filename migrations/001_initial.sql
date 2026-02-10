-- Migration: Initial schema for bank statement analyzer
-- Created: 2024-01-01

-- Statements table
CREATE TABLE statements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  bank_name TEXT,
  statement_period TEXT,
  total_transactions INTEGER DEFAULT 0,
  status TEXT DEFAULT 'processing'
);

-- Transactions table
CREATE TABLE transactions (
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
);

-- Create indexes for performance
CREATE INDEX idx_statements_user ON statements(user_id);
CREATE INDEX idx_transactions_statement ON transactions(statement_id);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_category ON transactions(category);