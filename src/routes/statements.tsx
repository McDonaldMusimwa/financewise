import { createFileRoute } from '@tanstack/react-router'
import { useUser } from '@clerk/tanstack-react-start'
import { useState, useRef, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { uploadStatement, getStatements } from '../server/statements'

export const Route = createFileRoute("/statements")({
  component: Statements,
  loader: async ({ context }) => {
    return { statements: [] }
  }
})

function Statements() {
  const { user, isLoaded } = useUser()
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [statements, setStatements] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.id) {
      loadStatements()
    }
  }, [user?.id])

  async function loadStatements() {
    if (!user?.id) return
    setLoading(true)
    try {
      const data = await getStatements({ data: user.id })
      setStatements(data || [])
    } catch (error) {
      console.error('Error loading statements:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user?.id) return

    if (!file.name.endsWith('.csv')) {
      alert('Please upload a CSV file')
      return
    }

    setUploading(true)
    setUploadProgress('Uploading file...')

    try {
      console.log('Starting upload for file:', file.name)
      
      // Read file as text since File objects can't be serialized
      const fileContent = await file.text()
      
      setUploadProgress('Parsing transactions...')
      const result = await uploadStatement({
        data: {
          fileName: file.name,
          fileContent: fileContent,
          userId: user.id,
          bankName: 'User Bank',
          period: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        }
      } as any)

      console.log('Upload successful:', result)
      setUploadProgress(`Success! Processed ${result.transactionCount} transactions`)
      setTimeout(() => {
        setUploadProgress('')
        setUploading(false)
        loadStatements()
      }, 2000)
    } catch (error) {
      console.error('Upload error details:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setUploadProgress(`Error: ${errorMessage}`)
      setTimeout(() => setUploadProgress(''), 5000)
      setUploading(false)
    }
  }

  if (!isLoaded) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-primary">Loading...</p></div>
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen"><Card><CardHeader><CardTitle>Access Denied</CardTitle><CardDescription>Please sign in to view this page</CardDescription></CardHeader></Card></div>
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-primary-dark mb-2">Bank Statements</h1>
            <p className="text-lg text-primary">View and manage your uploaded bank statements</p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              size="lg" 
              variant="default" 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload New Statement'}
            </Button>
          </div>
        </div>

        {uploadProgress && (
          <div className="mb-6 p-4 bg-light border-2 border-primary rounded-lg">
            <p className="text-primary-dark font-medium">{uploadProgress}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card><CardHeader><CardTitle className="text-lg">Total Statements</CardTitle><div className="text-3xl font-bold text-primary mt-2">{statements.length}</div></CardHeader></Card>
          <Card><CardHeader><CardTitle className="text-lg">Processed</CardTitle><div className="text-3xl font-bold text-green-600 mt-2">{statements.filter(s => s.status === 'completed').length}</div></CardHeader></Card>
          <Card><CardHeader><CardTitle className="text-lg">Processing</CardTitle><div className="text-3xl font-bold text-accent-dark mt-2">{statements.filter(s => s.status === 'processing').length}</div></CardHeader></Card>
          <Card><CardHeader><CardTitle className="text-lg">Total Transactions</CardTitle><div className="text-3xl font-bold text-primary mt-2">{statements.reduce((sum, s) => sum + (s.total_transactions || 0), 0)}</div></CardHeader></Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Statements</CardTitle>
            <CardDescription>Click on any statement to view detailed analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8 text-primary">Loading statements...</p>
            ) : statements.length === 0 ? (
              <p className="text-center py-8 text-primary">No statements uploaded yet. Upload your first CSV statement to get started!</p>
            ) : (
              <div className="space-y-4">
                {statements.map((statement) => (
                  <div key={statement.id} className="border-2 border-primary/20 rounded-lg p-6 hover:border-primary hover:shadow-md transition-all cursor-pointer">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-primary-dark mb-1">{statement.bank_name || 'Bank Statement'}</h3>
                        <p className="text-primary/70">{statement.statement_period || 'N/A'}</p>
                      </div>
                      <span className={`px-4 py-1 rounded-full text-sm font-semibold ${statement.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{statement.status === 'completed' ? 'Processed' : 'Processing'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div><p className="text-sm text-primary/60 mb-1">Upload Date</p><p className="font-semibold text-primary-dark">{new Date(statement.upload_date).toLocaleDateString()}</p></div>
                      <div><p className="text-sm text-primary/60 mb-1">Transactions</p><p className="font-semibold text-primary-dark">{statement.total_transactions}</p></div>
                      <div><p className="text-sm text-primary/60 mb-1">File</p><p className="font-semibold text-primary-dark text-sm truncate">{statement.file_name}</p></div>
                    </div>
                    <div className="flex gap-2">
                      <a href={`/analysis/${statement.id}`}><Button size="sm" variant="default">View Analysis</Button></a>
                      <Button size="sm" variant="outline">Download</Button>
                      <Button size="sm" variant="ghost">Delete</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-8 bg-light">
          <CardHeader><CardTitle>How to Upload Statements</CardTitle></CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-primary-dark">
              <li>Click the "Upload New Statement" button</li>
              <li>Select your bank statement file (CSV format)</li>
              <li>Our system will automatically process and categorize transactions</li>
              <li>Review the processed data in the analysis page</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
