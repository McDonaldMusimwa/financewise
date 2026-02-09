import { createFileRoute } from '@tanstack/react-router'
import { useUser } from '@clerk/tanstack-react-start'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'

export const Route = createFileRoute("/budgets")({
  component: Budgets,
})

function Budgets() {
  const { user, isLoaded } = useUser()

  if (!isLoaded) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-primary">Loading...</p></div>
  }

  if (!user) {
    return <div className="flex items-center justify-center min-h-screen"><Card><CardHeader><CardTitle>Access Denied</CardTitle><CardDescription>Please sign in to view this page</CardDescription></CardHeader></Card></div>
  }

  const budgets = [
    { id: 1, category: 'Food & Dining', limit: 1000, spent: 850, percentage: 85, status: 'on-track', icon: '🍽️' },
    { id: 2, category: 'Transportation', limit: 500, spent: 420, percentage: 84, status: 'on-track', icon: '🚗' },
    { id: 3, category: 'Entertainment', limit: 300, spent: 340, percentage: 113, status: 'exceeded', icon: '🎬' },
    { id: 4, category: 'Shopping', limit: 800, spent: 680, percentage: 85, status: 'on-track', icon: '🛍️' },
  ]

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0)
  const totalPercentage = Math.round((totalSpent / totalBudget) * 100)

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-primary-dark mb-2">Budgets 💰</h1>
            <p className="text-lg text-primary">Track and manage your spending budgets</p>
          </div>
          <Button size="lg" variant="default">➕ Create New Budget</Button>
        </div>

        <Card className="mb-8 bg-gradient-to-br from-primary to-primary-dark text-light">
          <CardHeader>
            <CardTitle className="text-light">Overall Budget Summary</CardTitle>
            <CardDescription className="text-light/80">This month's total budget performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div><p className="text-light/80 mb-2">Total Budget</p><p className="text-4xl font-bold">${totalBudget.toFixed(2)}</p></div>
              <div><p className="text-light/80 mb-2">Total Spent</p><p className="text-4xl font-bold">${totalSpent.toFixed(2)}</p></div>
              <div><p className="text-light/80 mb-2">Remaining</p><p className="text-4xl font-bold">${(totalBudget - totalSpent).toFixed(2)}</p></div>
            </div>
            <div className="mt-6">
              <div className="flex justify-between mb-2"><span className="font-semibold">Progress</span><span className="font-bold">{totalPercentage}%</span></div>
              <div className="w-full bg-light/30 rounded-full h-4"><div className={`h-4 rounded-full transition-all ${totalPercentage > 100 ? 'bg-red-500' : 'bg-accent'}`} style={{ width: `${Math.min(totalPercentage, 100)}%` }}></div></div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {budgets.map((budget) => (
            <Card key={budget.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{budget.icon}</span>
                    <div>
                      <CardTitle className="text-xl">{budget.category}</CardTitle>
                      <CardDescription>Monthly budget limit</CardDescription>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${budget.status === 'on-track' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {budget.status === 'on-track' ? '✓ On Track' : '⚠ Exceeded'}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-primary/70">Spent: ${budget.spent.toFixed(2)}</span>
                    <span className="font-semibold text-primary-dark">Limit: ${budget.limit.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-light rounded-full h-3">
                    <div className={`h-3 rounded-full transition-all ${budget.percentage > 100 ? 'bg-red-500' : budget.percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${Math.min(budget.percentage, 100)}%` }}></div>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className={`font-semibold ${budget.percentage > 100 ? 'text-red-600' : 'text-primary'}`}>{budget.percentage}% used</span>
                    <span className="text-primary/70">${(budget.limit - budget.spent).toFixed(2)} remaining</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" className="flex-1">Edit Budget</Button>
                  <Button size="sm" variant="ghost" className="flex-1">View Details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-light">
          <CardHeader><CardTitle>Budget Management Tips 💡</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-3 text-primary-dark">
              <li className="flex items-start gap-2"><span className="text-accent font-bold">•</span><span>Set realistic budget limits based on your income and expenses</span></li>
              <li className="flex items-start gap-2"><span className="text-accent font-bold">•</span><span>Review your budgets weekly to stay on track</span></li>
              <li className="flex items-start gap-2"><span className="text-accent font-bold">•</span><span>Enable notifications to get alerts when you're approaching your limit</span></li>
              <li className="flex items-start gap-2"><span className="text-accent font-bold">•</span><span>Adjust your budgets monthly based on your spending patterns</span></li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
