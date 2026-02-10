import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import './polyfills' // Import process polyfill for Cloudflare Workers

export interface R2Config {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  bucketName: string
}

// Helper function to get environment variables in both Node.js and Cloudflare Workers
function getEnvVar(key: string, fallback = ''): string {
  // In Cloudflare Workers context, env is passed as a global
  if (typeof globalThis !== 'undefined' && 'env' in globalThis) {
    return (globalThis as any).env?.[key] || fallback
  }
  // In Node.js context, use process.env
  return process.env[key] || fallback
}

export function getR2Config(): R2Config {
  const config = {
    accountId: getEnvVar('CLOUDFLARE_R2_ACCOUNT_ID'),
    accessKeyId: getEnvVar('CLOUDFLARE_R2_ACCESS_KEY_ID'),
    secretAccessKey: getEnvVar('CLOUDFLARE_R2_SECRET_ACCESS_KEY'),
    bucketName: getEnvVar('CLOUDFLARE_R2_BUCKET_NAME', 'finace')
  }
  
  console.log('R2 Config:', {
    accountId: config.accountId ? `${config.accountId.substring(0, 8)}...` : 'MISSING',
    accessKeyId: config.accessKeyId ? `${config.accessKeyId.substring(0, 8)}...` : 'MISSING',
    secretAccessKey: config.secretAccessKey ? 'SET' : 'MISSING',
    bucketName: config.bucketName
  })
  
  return config
}

function getS3Client(): S3Client {
  const config = getR2Config()
  
  return new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })
}

export async function uploadToR2(
  file: File,
  userId: string,
  fileName: string
): Promise<string> {
  const config = getR2Config()
  
  // Validate configuration
  if (!config.accountId || !config.accessKeyId || !config.secretAccessKey) {
    throw new Error('R2 credentials not configured. Please check your .env file.')
  }
  
  const s3Client = getS3Client()
  
  // Convert File to Buffer
  const buffer = Buffer.from(await file.arrayBuffer())
  
  // Create unique key with user folder
  const key = `statements/${userId}/${fileName}`
  
  console.log('Attempting upload to R2:', {
    bucket: config.bucketName,
    key,
    size: buffer.length
  })
  
  try {
    // Upload to R2
    await s3Client.send(new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      Body: buffer,
      ContentType: file.type || 'text/csv',
    }))
    
    console.log(`File uploaded successfully to R2: ${key}`)
    
    // Return the key/path (not a public URL since R2 bucket is private)
    return key
  } catch (error: any) {
    console.error('R2 Upload Error Details:', {
      message: error.message,
      code: error.code,
      statusCode: error.$metadata?.httpStatusCode,
      requestId: error.$metadata?.requestId,
      name: error.name
    })
    throw new Error(`Failed to upload file to R2: ${error.message}`)
  }
}

export async function getFileFromR2(fileKey: string): Promise<Buffer> {
  const config = getR2Config()
  const s3Client = getS3Client()
  
  try {
    const response = await s3Client.send(new GetObjectCommand({
      Bucket: config.bucketName,
      Key: fileKey,
    }))
    
    // Convert stream to buffer
    const stream = response.Body as any
    const chunks: Uint8Array[] = []
    
    for await (const chunk of stream) {
      chunks.push(chunk)
    }
    
    return Buffer.concat(chunks)
  } catch (error) {
    console.error('Error downloading from R2:', error)
    throw new Error('Failed to download file from R2')
  }
}
