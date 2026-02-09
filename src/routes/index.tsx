// src/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { SignedIn, SignedOut, SignInButton } from '@clerk/tanstack-react-start'
import { Button } from '../components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'

export const Route = createFileRoute("/")({
  component: Home,
})

function Home() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-primary-dark text-light py-20 px-4 text-center">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Welcome to BankStatement Reader
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Your intelligent financial companion for managing and analyzing bank statements
          </p>
          <SignedOut>
            <SignInButton mode="modal">
              <Button size="lg" variant="secondary" className="text-lg px-10 py-6">
                Get Started
              </Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <Button size="lg" variant="secondary" className="text-lg px-10 py-6">
              <a href="/dashboard" className="no-underline text-inherit">
                Go to Dashboard
              </a>
            </Button>
          </SignedIn>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl text-center mb-12 text-primary-dark font-bold">
          Powerful Features for Your Financial Management
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature Card 1 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="text-5xl mb-4">📊</div>
              <CardTitle>Smart Analysis</CardTitle>
              <CardDescription className="text-base mt-2">
                Automatically analyze your bank statements with intelligent categorization 
                and spending insights
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Feature Card 2 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="text-5xl mb-4">🔒</div>
              <CardTitle>Secure & Private</CardTitle>
              <CardDescription className="text-base mt-2">
                Your financial data is encrypted and stored securely. We prioritize 
                your privacy and data protection
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Feature Card 3 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="text-5xl mb-4">💡</div>
              <CardTitle>Budget Tracking</CardTitle>
              <CardDescription className="text-base mt-2">
                Set budgets, track expenses, and receive alerts to help you 
                stay on top of your financial goals
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-light py-16 px-4 text-center mt-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl mb-4 text-primary-dark font-bold">
            Ready to Take Control of Your Finances?
          </h2>
          <p className="text-lg md:text-xl mb-8 text-primary">
            Upload your bank statements and start managing your money smarter today
          </p>
          <SignedOut>
            <SignInButton mode="modal">
              <Button size="lg" className="text-lg px-10 py-6">
                Sign Up Now
              </Button>
            </SignInButton>
          </SignedOut>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary-dark text-light py-8 px-4 text-center mt-8">
        <p>© 2026 BankStatement Reader. All rights reserved.</p>
      </footer>
    </div>
  )
}