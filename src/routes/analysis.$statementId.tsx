import { createFileRoute, Link } from '@tanstack/react-router'
import { useUser } from '@clerk/tanstack-react-start'
import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { getStatementById, getTransactionsByStatement, getCategoryAnalysis } from '../server/statements'

export const Route = createFileRoute("/analysis/$statementId")({
  component: AnalysisPage,
})

function AnalysisPage() {
  const { statementId } = Route.useParams()
  const { user, isLoaded } = useUser()
  const [statement, setStatement] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    if (user?.id && statementId) {
      loadData()
    }
  }, [user, statementId])

  async function loadData() {
    setLoading(true)
    try {
      const id = parseInt(statementId)
      const [stmtData, txnData, catData] = await Promise.all([
        getStatementById({ data: id }),
        getTransactionsByStatement({ data: id }),
        getCategoryAnalysis({ data: id })
      ])
      setStatement(stmtData)
      setTransactions(txnData || [])
      setCategoryData(catData || [])
    } catch (error) {
      console.error('Error loading analysis:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredTransactions = filter === 'all'
    ? transactions
    : transactions.filter(t => t.category === filter)

  const income = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0)
  const expenses = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0)

  if (!isLoaded || loading) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-primary">Loading analysis...</p></div>
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen"><Card><CardHeader><CardTitle>Access Denied</CardTitle><CardDescription>Please sign in to view this page</CardDescription></CardHeader></Card></div>
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link to="/statements"><Button variant="outline"> Back to Statements</Button></Link>
          <h1 className="text-4xl font-bold text-primary-dark mt-4 mb-2">Transaction Analysis</h1>
          <p className="text-lg text-primary">{statement?.bank_name} - {statement?.statement_period}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-green-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-lg text-green-700">Income</CardTitle>
              <div className="text-3xl font-bold text-green-700 mt-2">R{income.toFixed(2)}</div>
            </CardHeader>
          </Card>
          <Card className="bg-red-50 border-red-200">
            <CardHeader>
              <CardTitle className="text-lg text-red-700">Expenses</CardTitle>
              <div className="text-3xl font-bold text-red-700 mt-2">R{expenses.toFixed(2)}</div>
            </CardHeader>
          </Card>
          <Card className={`${income - expenses >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
            <CardHeader>
              <CardTitle className={`text-lg ${income - expenses >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>Net Change</CardTitle>
              <div className={`text-3xl font-bold mt-2 ${income - expenses >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>R{(income - expenses).toFixed(2)}</div>
            </CardHeader>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
            <CardDescription>Click a category to filter transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                onClick={() => setFilter('all')}
                className="mr-2 mb-2"
              >
                All Categories ({transactions.length})
              </Button>
              {categoryData.map((cat: any) => {
                const maxTotal = Math.max(...categoryData.map((c: any) => Math.abs(c.total)))
                const barWidth = (Math.abs(cat.total) / maxTotal) * 100
                return (
                  <div key={cat.category} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => setFilter(cat.category)}
                        className={`text-left font-semibold hover:text-primary transition-colors ${filter === cat.category ? 'text-primary' : 'text-primary-dark'}`}
                      >
                        {cat.category}
                      </button>
                      <span className="text-sm text-primary/70">{cat.count} transactions</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                        <div
                          className="bg-accent h-full flex items-center justify-end pr-2"
                          style={{ width: `${barWidth}%` }}
                        >
                          <span className="text-xs font-bold text-white">R{Math.abs(cat.total).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transactions {filter !== 'all' && `- ${filter}`}</CardTitle>
            <CardDescription>{filteredTransactions.length} transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredTransactions.map((txn: any) => (
                <div key={txn.id} className="border-b border-primary/10 py-3 flex justify-between items-center">
                  <div className="flex-1">
                    <p className="font-semibold text-primary-dark">{txn.description}</p>
                    <div className="flex gap-4 text-sm text-primary/60 mt-1">
                      <span>{new Date(txn.transaction_date).toLocaleDateString()}</span>
                      <span className="px-2 py-0.5 bg-light rounded text-primary text-xs">{txn.category}</span>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${txn.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.amount >= 0 ? '+' : ''}R{txn.amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
