/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
} from '@tanstack/react-router'
import { ClerkProvider, SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/tanstack-react-start'
import '../styles/globals.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'BankStatement Reader',
      },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <ClerkProvider>
      <RootDocument>
        <NavigationBar />
        <Outlet />
      </RootDocument>
    </ClerkProvider>
  )
}

function NavigationBar() {
  return (
    <nav className="bg-primary shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link 
            to="/" 
            className="text-2xl font-bold text-light hover:text-accent transition-colors"
          >
            💰 BankStatement Reader
          </Link>
          
          <SignedIn>
            <div className="flex items-center gap-8">
              <Link 
                to="/dashboard" 
                className="text-light hover:text-accent font-medium transition-colors"
                activeProps={{
                  className: "text-accent font-bold"
                }}
              >
                Dashboard
              </Link>
              <Link 
                to="/statements" 
                className="text-light hover:text-accent font-medium transition-colors"
                activeProps={{
                  className: "text-accent font-bold"
                }}
              >
                Statements
              </Link>
              <Link 
                to="/budgets" 
                className="text-light hover:text-accent font-medium transition-colors"
                activeProps={{
                  className: "text-accent font-bold"
                }}
              >
                Budgets
              </Link>
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>
          
          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-accent text-primary-dark px-6 py-2 rounded-md font-semibold hover:bg-accent-dark transition-colors">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      </div>
    </nav>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
