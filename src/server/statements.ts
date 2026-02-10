import { createServerFn } from '@tanstack/react-start'
import '../lib/polyfills' // Import process polyfill for Cloudflare Workers
import { statementQueries, transactionQueries } from '../lib/database'
import { uploadToR2, getFileFromR2 } from '../lib/r2'
import { parseCSV, categorizeTransaction } from '../lib/csvParser'

export const uploadStatement = createServerFn({ method: 'POST' })
  .handler(async ({ data }: any) => {
    try {
      console.log('Upload statement handler called')
      const { fileName, fileContent, userId, bankName, period } = data
      
      console.log('Received data:', { fileName, userId, bankName, period, contentLength: fileContent?.length })
      
      // Validate inputs
      if (!fileName || !fileContent || !userId) {
        throw new Error('File name, content, and userId are required')
      }
      
      // Create a File-like object for R2 upload
      const fileBlob = new Blob([fileContent], { type: 'text/csv' })
      const file = new File([fileBlob], fileName, { type: 'text/csv' })
      
      // Upload file to R2
      console.log('Uploading to R2...')
      const timestamp = Date.now()
      const fileKey = await uploadToR2(file, userId, `${timestamp}-${fileName}`)
      console.log('File uploaded to R2:', fileKey)
      
      // Create statement record
      console.log('Creating statement record...')
      const statementId = await statementQueries.create({
        user_id: userId,
        file_name: fileName,
        file_url: fileKey,
        bank_name: bankName || null,
        statement_period: period || null
      })
      console.log('Statement created with ID:', statementId)
      
      // Parse CSV and store transactions
      console.log('Parsing CSV content...')
      const parsedTransactions = parseCSV(fileContent)
      console.log('Parsed transactions count:', parsedTransactions.length)
      
      const transactions = parsedTransactions.map(txn => ({
        statement_id: statementId,
        user_id: userId,
        transaction_date: txn.date,
        description: txn.description,
        amount: txn.amount,
        balance: txn.balance || null,
        category: categorizeTransaction(txn.description)
      }))
      
      // Bulk insert transactions
      console.log('Storing transactions in database...')
      await transactionQueries.bulkCreate(transactions)
      
      // Update statement status
      await statementQueries.updateStatus(statementId, 'completed', transactions.length)
      console.log('Upload complete!')
      
      return { success: true, statementId, transactionCount: transactions.length }
    } catch (error) {
      console.error('Error uploading statement:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      throw new Error(`Failed to upload statement: ${errorMessage}`)
    }
  })

export const getStatements = createServerFn({ method: 'GET' })
  .inputValidator((userId: string) => userId)
  .handler(async ({ data: userId }) => {
    return await statementQueries.getByUserId(userId)
  })

export const getStatementById = createServerFn({ method: 'GET' })
  .inputValidator((id: number) => id)
  .handler(async ({ data: id }) => {
    return await statementQueries.getById(id)
  })

export const getTransactionsByStatement = createServerFn({ method: 'GET' })
  .inputValidator((statementId: number) => statementId)
  .handler(async ({ data: statementId }) => {
    const transactions = await transactionQueries.getByStatementId(statementId)
    return transactions
  })

export const getRecentTransactions = createServerFn({ method: 'GET' })
  .inputValidator((data: { userId: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    return await transactionQueries.getByUserId(data.userId, data.limit)
  })

export const getCategoryAnalysis = createServerFn({ method: 'GET' })
  .inputValidator((statementId: number) => statementId)
  .handler(async ({ data: statementId }) => {
    const categoryData = await transactionQueries.getCategoryAggregation(statementId)
    return categoryData
  })
