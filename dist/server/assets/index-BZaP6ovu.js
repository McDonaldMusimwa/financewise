import { jsxs, jsx } from "react/jsx-runtime";
import { B as Button, C as Card, a as CardHeader, b as CardTitle, c as CardDescription } from "./button-Ddae-I1M.js";
import { SignedOut, SignInButton, SignedIn } from "@clerk/clerk-react";
import "react";
import "class-variance-authority";
import "clsx";
import "tailwind-merge";
function Home() {
  return /* @__PURE__ */ jsxs("div", { className: "bg-white min-h-screen", children: [
    /* @__PURE__ */ jsx("section", { className: "bg-gradient-to-br from-primary to-primary-dark text-light py-20 px-4 text-center", children: /* @__PURE__ */ jsxs("div", { className: "max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-5xl md:text-6xl font-bold mb-6", children: "Welcome to BankStatement Reader" }),
      /* @__PURE__ */ jsx("p", { className: "text-xl md:text-2xl mb-8 opacity-90", children: "Your intelligent financial companion for managing and analyzing bank statements" }),
      /* @__PURE__ */ jsx(SignedOut, { children: /* @__PURE__ */ jsx(SignInButton, { mode: "modal", children: /* @__PURE__ */ jsx(Button, { size: "lg", variant: "secondary", className: "text-lg px-10 py-6", children: "Get Started" }) }) }),
      /* @__PURE__ */ jsx(SignedIn, { children: /* @__PURE__ */ jsx(Button, { size: "lg", variant: "secondary", className: "text-lg px-10 py-6", children: /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "no-underline text-inherit", children: "Go to Dashboard" }) }) })
    ] }) }),
    /* @__PURE__ */ jsxs("section", { className: "py-16 px-4 max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-4xl md:text-5xl text-center mb-12 text-primary-dark font-bold", children: "Powerful Features for Your Financial Management" }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8", children: [
        /* @__PURE__ */ jsx(Card, { className: "hover:shadow-lg transition-shadow", children: /* @__PURE__ */ jsxs(CardHeader, { children: [
          /* @__PURE__ */ jsx("div", { className: "text-5xl mb-4", children: "📊" }),
          /* @__PURE__ */ jsx(CardTitle, { children: "Smart Analysis" }),
          /* @__PURE__ */ jsx(CardDescription, { className: "text-base mt-2", children: "Automatically analyze your bank statements with intelligent categorization and spending insights" })
        ] }) }),
        /* @__PURE__ */ jsx(Card, { className: "hover:shadow-lg transition-shadow", children: /* @__PURE__ */ jsxs(CardHeader, { children: [
          /* @__PURE__ */ jsx("div", { className: "text-5xl mb-4", children: "🔒" }),
          /* @__PURE__ */ jsx(CardTitle, { children: "Secure & Private" }),
          /* @__PURE__ */ jsx(CardDescription, { className: "text-base mt-2", children: "Your financial data is encrypted and stored securely. We prioritize your privacy and data protection" })
        ] }) }),
        /* @__PURE__ */ jsx(Card, { className: "hover:shadow-lg transition-shadow", children: /* @__PURE__ */ jsxs(CardHeader, { children: [
          /* @__PURE__ */ jsx("div", { className: "text-5xl mb-4", children: "💡" }),
          /* @__PURE__ */ jsx(CardTitle, { children: "Budget Tracking" }),
          /* @__PURE__ */ jsx(CardDescription, { className: "text-base mt-2", children: "Set budgets, track expenses, and receive alerts to help you stay on top of your financial goals" })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "bg-light py-16 px-4 text-center mt-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-3xl md:text-4xl mb-4 text-primary-dark font-bold", children: "Ready to Take Control of Your Finances?" }),
      /* @__PURE__ */ jsx("p", { className: "text-lg md:text-xl mb-8 text-primary", children: "Upload your bank statements and start managing your money smarter today" }),
      /* @__PURE__ */ jsx(SignedOut, { children: /* @__PURE__ */ jsx(SignInButton, { mode: "modal", children: /* @__PURE__ */ jsx(Button, { size: "lg", className: "text-lg px-10 py-6", children: "Sign Up Now" }) }) })
    ] }) }),
    /* @__PURE__ */ jsx("footer", { className: "bg-primary-dark text-light py-8 px-4 text-center mt-8", children: /* @__PURE__ */ jsx("p", { children: "© 2026 BankStatement Reader. All rights reserved." }) })
  ] });
}
export {
  Home as component
};
