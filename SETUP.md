# BankStatement Reader - Setup Instructions

## Clerk Authentication Setup

To enable authentication in your application, follow these steps:

### 1. Create a Clerk Account
1. Go to [clerk.com](https://clerk.com) and sign up for a free account
2. Create a new application in the Clerk dashboard
3. Choose the authentication methods you want (Email, Google, etc.)

### 2. Get Your API Keys
1. In your Clerk dashboard, go to **API Keys**
2. Copy your **Publishable Key**

### 3. Configure Environment Variables
1. Create a `.env` file in the root of your project (c:\projects\tanstart)
2. Add your Clerk publishable key:
   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

### 4. Run the Application
```bash
npm run dev
```

The app will run on http://localhost:3000

## Features

### Public Pages
- **Homepage (/)**: Welcome page with app features

### Protected Pages (Require Sign In)
- **Dashboard (/dashboard)**: Overview of financial activity
- **Statements (/statements)**: View and manage bank statements
- **Budgets (/budgets)**: Track and manage spending budgets

## Tech Stack
- **TanStack Start**: Full-stack React framework
- **Clerk**: Authentication
- **Tailwind CSS**: Styling
- **shadcn/ui**: UI components
- **TypeScript**: Type safety

## Color Palette
- Primary: #606c38 (olive green)
- Primary Dark: #283618 (dark green)
- Accent: #dda15e (bronze)
- Accent Dark: #bc6c25 (brown)
- Light: #fefae0 (cream)
