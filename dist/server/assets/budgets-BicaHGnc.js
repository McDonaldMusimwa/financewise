import { jsx, jsxs } from "react/jsx-runtime";
import { C as Card, a as CardHeader, b as CardTitle, c as CardDescription, B as Button, d as CardContent } from "./button-Ddae-I1M.js";
import { useUser } from "@clerk/clerk-react";
import "react";
import "class-variance-authority";
import "clsx";
import "tailwind-merge";
function Budgets() {
  const {
    user,
    isLoaded
  } = useUser();
  if (!isLoaded) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx("p", { className: "text-xl text-primary", children: "Loading..." }) });
  }
  if (!user) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsx(CardTitle, { children: "Access Denied" }),
      /* @__PURE__ */ jsx(CardDescription, { children: "Please sign in to view this page" })
    ] }) }) });
  }
  const budgets = [{
    id: 1,
    category: "Food & Dining",
    limit: 1e3,
    spent: 850,
    percentage: 85,
    status: "on-track",
    icon: "🍽️"
  }, {
    id: 2,
    category: "Transportation",
    limit: 500,
    spent: 420,
    percentage: 84,
    status: "on-track",
    icon: "🚗"
  }, {
    id: 3,
    category: "Entertainment",
    limit: 300,
    spent: 340,
    percentage: 113,
    status: "exceeded",
    icon: "🎬"
  }, {
    id: 4,
    category: "Shopping",
    limit: 800,
    spent: 680,
    percentage: 85,
    status: "on-track",
    icon: "🛍️"
  }];
  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalPercentage = Math.round(totalSpent / totalBudget * 100);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-white p-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8 flex justify-between items-center", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-primary-dark mb-2", children: "Budgets 💰" }),
        /* @__PURE__ */ jsx("p", { className: "text-lg text-primary", children: "Track and manage your spending budgets" })
      ] }),
      /* @__PURE__ */ jsx(Button, { size: "lg", variant: "default", children: "➕ Create New Budget" })
    ] }),
    /* @__PURE__ */ jsxs(Card, { className: "mb-8 bg-gradient-to-br from-primary to-primary-dark text-light", children: [
      /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-light", children: "Overall Budget Summary" }),
        /* @__PURE__ */ jsx(CardDescription, { className: "text-light/80", children: "This month's total budget performance" })
      ] }),
      /* @__PURE__ */ jsxs(CardContent, { children: [
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-light/80 mb-2", children: "Total Budget" }),
            /* @__PURE__ */ jsxs("p", { className: "text-4xl font-bold", children: [
              "$",
              totalBudget.toFixed(2)
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-light/80 mb-2", children: "Total Spent" }),
            /* @__PURE__ */ jsxs("p", { className: "text-4xl font-bold", children: [
              "$",
              totalSpent.toFixed(2)
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-light/80 mb-2", children: "Remaining" }),
            /* @__PURE__ */ jsxs("p", { className: "text-4xl font-bold", children: [
              "$",
              (totalBudget - totalSpent).toFixed(2)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between mb-2", children: [
            /* @__PURE__ */ jsx("span", { className: "font-semibold", children: "Progress" }),
            /* @__PURE__ */ jsxs("span", { className: "font-bold", children: [
              totalPercentage,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "w-full bg-light/30 rounded-full h-4", children: /* @__PURE__ */ jsx("div", { className: `h-4 rounded-full transition-all ${totalPercentage > 100 ? "bg-red-500" : "bg-accent"}`, style: {
            width: `${Math.min(totalPercentage, 100)}%`
          } }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8", children: budgets.map((budget) => /* @__PURE__ */ jsxs(Card, { className: "hover:shadow-lg transition-shadow", children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-start", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx("span", { className: "text-4xl", children: budget.icon }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(CardTitle, { className: "text-xl", children: budget.category }),
            /* @__PURE__ */ jsx(CardDescription, { children: "Monthly budget limit" })
          ] })
        ] }),
        /* @__PURE__ */ jsx("span", { className: `px-3 py-1 rounded-full text-xs font-semibold ${budget.status === "on-track" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`, children: budget.status === "on-track" ? "✓ On Track" : "⚠ Exceeded" })
      ] }) }),
      /* @__PURE__ */ jsxs(CardContent, { children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-sm mb-2", children: [
            /* @__PURE__ */ jsxs("span", { className: "text-primary/70", children: [
              "Spent: $",
              budget.spent.toFixed(2)
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "font-semibold text-primary-dark", children: [
              "Limit: $",
              budget.limit.toFixed(2)
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "w-full bg-light rounded-full h-3", children: /* @__PURE__ */ jsx("div", { className: `h-3 rounded-full transition-all ${budget.percentage > 100 ? "bg-red-500" : budget.percentage > 80 ? "bg-yellow-500" : "bg-green-500"}`, style: {
            width: `${Math.min(budget.percentage, 100)}%`
          } }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-sm mt-2", children: [
            /* @__PURE__ */ jsxs("span", { className: `font-semibold ${budget.percentage > 100 ? "text-red-600" : "text-primary"}`, children: [
              budget.percentage,
              "% used"
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "text-primary/70", children: [
              "$",
              (budget.limit - budget.spent).toFixed(2),
              " remaining"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2 mt-4", children: [
          /* @__PURE__ */ jsx(Button, { size: "sm", variant: "outline", className: "flex-1", children: "Edit Budget" }),
          /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "flex-1", children: "View Details" })
        ] })
      ] })
    ] }, budget.id)) }),
    /* @__PURE__ */ jsxs(Card, { className: "bg-light", children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Budget Management Tips 💡" }) }),
      /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("ul", { className: "space-y-3 text-primary-dark", children: [
        /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-accent font-bold", children: "•" }),
          /* @__PURE__ */ jsx("span", { children: "Set realistic budget limits based on your income and expenses" })
        ] }),
        /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-accent font-bold", children: "•" }),
          /* @__PURE__ */ jsx("span", { children: "Review your budgets weekly to stay on track" })
        ] }),
        /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-accent font-bold", children: "•" }),
          /* @__PURE__ */ jsx("span", { children: "Enable notifications to get alerts when you're approaching your limit" })
        ] }),
        /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-accent font-bold", children: "•" }),
          /* @__PURE__ */ jsx("span", { children: "Adjust your budgets monthly based on your spending patterns" })
        ] })
      ] }) })
    ] })
  ] }) });
}
export {
  Budgets as component
};
