# 💰 BankStatement Reader

A modern, secure web application for reading, analyzing, and managing bank statements. Built with TanStack Start, Clerk authentication, and styled with Tailwind CSS & shadcn/ui components.

## 🎨 Color Palette

- **Primary**: #606c38 (olive green)
- **Primary Dark**: #283618 (dark green)
- **Accent**: #dda15e (bronze)
- **Accent Dark**: #bc6c25 (brown)
- **Light**: #fefae0 (cream)

## ✨ Features

### Public Pages
- **Homepage (/)**: Welcome page showcasing app features and benefits

### Protected Pages (Authentication Required)
- **Dashboard (/dashboard)**: 
  - Financial overview with key metrics
  - Recent transactions
  - Spending by category
  - Quick actions

- **Statements (/statements)**:
  - View all uploaded bank statements
  - Statement status tracking
  - Transaction counts and balances
  - Upload new statements

- **Budgets (/budgets)**:
  - Budget tracking by category
  - Visual progress indicators
  - Budget vs actual spending
  - Budget management tips

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or later)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Clerk Authentication**
   - Go to [clerk.com](https://clerk.com) and create a free account
   - Create a new application
   - Get your **Publishable Key** from the API Keys section
   - Copy it to your `.env` file:
   ```bash
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Sign up or sign in to access protected routes

## 🛠️ Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) - Full-stack React framework
- **Authentication**: [Clerk](https://clerk.com) - Complete user management
- **Styling**: [Tailwind CSS](https://tailwindcss.com) - Utility-first CSS
- **UI Components**: [shadcn/ui](https://ui.shadcn.com) - Beautiful, accessible components
- **Language**: TypeScript - Type-safe development
- **Build Tool**: Vite - Fast build and HMR

## 📁 Project Structure

```
tanstart/
├── src/
│   ├── components/
│   │   └── ui/          # shadcn/ui components
│   │       ├── button.tsx
│   │       └── card.tsx
│   ├── lib/
│   │   └── utils.ts     # Utility functions
│   ├── routes/          # File-based routing
│   │   ├── __root.tsx   # Root layout with nav
│   │   ├── index.tsx    # Homepage
│   │   ├── dashboard.tsx
│   │   ├── statements.tsx
│   │   └── budgets.tsx
│   └── styles/
│       └── globals.css  # Global styles
├── .env                 # Environment variables
├── tailwind.config.js   # Tailwind configuration
└── vite.config.ts       # Vite configuration
```

## 🔐 Authentication Flow

1. Users land on the homepage
2. Click "Sign In" or "Get Started"
3. Clerk modal handles authentication
4. After sign-in, users can access:
   - Dashboard
   - Statements
   - Budgets
5. Navigation bar shows user avatar and sign-out option

## 🎯 Features to Implement

- [ ] File upload functionality for bank statements
- [ ] PDF/CSV parsing
- [ ] Transaction categorization with AI
- [ ] Budget alerts and notifications
- [ ] Export reports
- [ ] Multi-bank account support
- [ ] Data visualization charts
- [ ] Mobile responsive improvements

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For issues or questions:
1. Check the [SETUP.md](SETUP.md) file
2. Review Clerk documentation at [docs.clerk.com](https://docs.clerk.com)
3. Check TanStack Start docs at [tanstack.com/start](https://tanstack.com/start)

---

Built with ❤️ using modern web technologies
