import { parse } from 'csv-parse/sync'

export interface ParsedTransaction {
  date: string
  description: string
  amount: number
  balance?: number
}

export function parseCSV(csvContent: string): ParsedTransaction[] {
  try {
    // Split into lines to detect format
    const lines = csvContent.split('\n').filter(line => line.trim())
    
    // Check if this is the specific bank format (starts with "Statement Enquiry")
    if (lines[0]?.includes('Statement Enquiry')) {
      return parseBankStatementFormat(csvContent)
    }
    
    // Otherwise use standard CSV parser with headers
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    })

    return records.map((record: any) => {
      // Try to identify common CSV formats
      const date = record.Date || record.date || record['Transaction Date'] || record['Posting Date']
      const description = record.Description || record.description || record.Memo || record.Details
      const amount = parseFloat(record.Amount || record.amount || record.Debit || record.Credit || '0')
      const balance = record.Balance || record.balance ? parseFloat(record.Balance || record.balance) : undefined

      return {
        date: formatDate(date),
        description: description || 'Unknown',
        amount: amount,
        balance: balance
      }
    })
  } catch (error) {
    console.error('Error parsing CSV:', error)
    throw new Error('Failed to parse CSV file')
  }
}

function parseBankStatementFormat(csvContent: string): ParsedTransaction[] {
  // Parse without column headers
  const records = parse(csvContent, {
    columns: false,
    skip_empty_lines: true,
    trim: true,
    from_line: 5 // Skip first 4 metadata rows
  })

  return records
    .filter((record: any[]) => {
      // Filter out rows that don't look like transactions
      // Transaction rows have: date in column 0, description in column 1, amount in column 2, balance in column 3
      return record.length >= 3 && record[0] && record[0].match(/\d{2}[A-Za-z]{3}\d{4}/)
    })
    .map((record: any[]) => {
      const date = record[0]
      const description = record[1] || 'Unknown'
      const amount = parseFloat(record[2]?.replace(/[^\d.-]/g, '') || '0')
      const balance = record[3] ? parseFloat(record[3].replace(/[^\d.-]/g, '')) : undefined

      return {
        date: formatDate(date),
        description: description,
        amount: amount,
        balance: balance
      }
    })
}

function formatDate(dateStr: string): string {
  try {
    // Handle format like "02Jan2026"
    const monthMap: { [key: string]: number } = {
      'jan': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'may': 4, 'jun': 5,
      'jul': 6, 'aug': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dec': 11
    }
    
    const match = dateStr.match(/(\d{2})([A-Za-z]{3})(\d{4})/)
    if (match) {
      const [, day, month, year] = match
      const monthIndex = monthMap[month.toLowerCase()]
      if (monthIndex !== undefined) {
        const date = new Date(parseInt(year), monthIndex, parseInt(day))
        return date.toISOString().split('T')[0]
      }
    }
    
    // Try standard date parsing
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0]
    }
    
    // Try parsing different formats
    const parts = dateStr.split(/[\/\-]/)
    if (parts.length === 3) {
      // Assume MM/DD/YYYY or DD/MM/YYYY
      const [a, b, c] = parts.map(p => parseInt(p))
      // Try MM/DD/YYYY first
      const attempt1 = new Date(c, a - 1, b)
      if (!isNaN(attempt1.getTime())) {
        return attempt1.toISOString().split('T')[0]
      }
      // Try DD/MM/YYYY
      const attempt2 = new Date(c, b - 1, a)
      if (!isNaN(attempt2.getTime())) {
        return attempt2.toISOString().split('T')[0]
      }
    }
    return new Date().toISOString().split('T')[0]
  } catch {
    return new Date().toISOString().split('T')[0]
  }
}

export function categorizeTransaction(description: string): string {
  const desc = description.toLowerCase()
  
  // Food & Dining
  if (desc.includes('restaurant') || desc.includes('cafe') || desc.includes('coffee') || 
      desc.includes('food') || desc.includes('pizza') || desc.includes('burger') ||
      desc.includes('grocery') || desc.includes('supermarket') || desc.includes('market') ||
      desc.includes('spar') || desc.includes('kfc') || desc.includes('takealot')) {
    return 'Food & Dining'
  }
  
  // Transportation
  if (desc.includes('gas') || desc.includes('fuel') || desc.includes('uber') || 
      desc.includes('lyft') || desc.includes('taxi') || desc.includes('parking') ||
      desc.includes('transit') || desc.includes('bus') || desc.includes('train') ||
      desc.includes('engen')) {
    return 'Transportation'
  }
  
  // Utilities & Bills
  if (desc.includes('electric') || desc.includes('water') || desc.includes('gas bill') ||
      desc.includes('internet') || desc.includes('phone') || desc.includes('utility') ||
      desc.includes('prepaid') || desc.includes('vodacom') || desc.includes('mtn') ||
      desc.includes('telkom')) {
    return 'Utilities'
  }
  
  // Entertainment
  if (desc.includes('netflix') || desc.includes('spotify') || desc.includes('movie') ||
      desc.includes('theater') || desc.includes('game') || desc.includes('entertainment') ||
      desc.includes('muizenberg') || desc.includes('tasha')) {
    return 'Entertainment'
  }
  
  // Shopping
  if (desc.includes('amazon') || desc.includes('walmart') || desc.includes('target') ||
      desc.includes('shop') || desc.includes('store') || desc.includes('retail') ||
      desc.includes('ae ') || desc.includes('buitengracht')) {
    return 'Shopping'
  }
  
  // ATM/Cash
  if (desc.includes('atm') || desc.includes('cash')) {
    return 'Cash Withdrawal'
  }
  
  // Transfers & Banking
  if (desc.includes('capitec') || desc.includes('brought forward') || desc.includes('carried forward')) {
    return 'Banking & Transfers'
  }
  
  // Income
  if (desc.includes('salary') || desc.includes('deposit') || desc.includes('payment received') ||
      desc.includes('transfer in') || desc.includes('income')) {
    return 'Income'
  }
  
  // Healthcare
  if (desc.includes('pharmacy') || desc.includes('clicks') || desc.includes('dischem') ||
      desc.includes('doctor') || desc.includes('hospital') || desc.includes('medical') || 
      desc.includes('health')) {
    return 'Healthcare'
  }
  
  return 'Other'
}
