import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { C as Card, a as CardHeader, b as CardTitle, c as CardDescription, B as Button, d as CardContent } from "./button-Ddae-I1M.js";
import { a as getStatementById, b as getTransactionsByStatement, c as getCategoryAnalysis } from "./statements-D3l7dsiH.js";
import { R as Route } from "./router-CMcNzwNv.js";
import { useUser } from "@clerk/clerk-react";
import "class-variance-authority";
import "clsx";
import "tailwind-merge";
import "../server.js";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "@tanstack/react-router/ssr/server";
import "./polyfills-Ch4aLodV.js";
import "@clerk/shared/error";
import "@clerk/shared/getEnvVariable";
import "@clerk/shared/underscore";
function AnalysisPage() {
  const {
    statementId
  } = Route.useParams();
  const {
    user,
    isLoaded
  } = useUser();
  const [statement, setStatement] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    if (user?.id && statementId) {
      loadData();
    }
  }, [user, statementId]);
  async function loadData() {
    setLoading(true);
    try {
      const id = parseInt(statementId);
      const [stmtData, txnData, catData] = await Promise.all([getStatementById({
        data: id
      }), getTransactionsByStatement({
        data: id
      }), getCategoryAnalysis({
        data: id
      })]);
      setStatement(stmtData);
      setTransactions(txnData || []);
      setCategoryData(catData || []);
    } catch (error) {
      console.error("Error loading analysis:", error);
    } finally {
      setLoading(false);
    }
  }
  const filteredTransactions = filter === "all" ? transactions : transactions.filter((t) => t.category === filter);
  const income = transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
  if (!isLoaded || loading) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx("p", { className: "text-xl text-primary", children: "Loading analysis..." }) });
  }
  if (!user) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsx(CardTitle, { children: "Access Denied" }),
      /* @__PURE__ */ jsx(CardDescription, { children: "Please sign in to view this page" })
    ] }) }) });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-white p-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsx(Link, { to: "/statements", children: /* @__PURE__ */ jsx(Button, { variant: "outline", children: " Back to Statements" }) }),
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-primary-dark mt-4 mb-2", children: "Transaction Analysis" }),
      /* @__PURE__ */ jsxs("p", { className: "text-lg text-primary", children: [
        statement?.bank_name,
        " - ",
        statement?.statement_period
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6 mb-8", children: [
      /* @__PURE__ */ jsx(Card, { className: "bg-green-50 border-green-200", children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg text-green-700", children: "Income" }),
        /* @__PURE__ */ jsxs("div", { className: "text-3xl font-bold text-green-700 mt-2", children: [
          "R",
          income.toFixed(2)
        ] })
      ] }) }),
      /* @__PURE__ */ jsx(Card, { className: "bg-red-50 border-red-200", children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg text-red-700", children: "Expenses" }),
        /* @__PURE__ */ jsxs("div", { className: "text-3xl font-bold text-red-700 mt-2", children: [
          "R",
          expenses.toFixed(2)
        ] })
      ] }) }),
      /* @__PURE__ */ jsx(Card, { className: `${income - expenses >= 0 ? "bg-blue-50 border-blue-200" : "bg-orange-50 border-orange-200"}`, children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: `text-lg ${income - expenses >= 0 ? "text-blue-700" : "text-orange-700"}`, children: "Net Change" }),
        /* @__PURE__ */ jsxs("div", { className: `text-3xl font-bold mt-2 ${income - expenses >= 0 ? "text-blue-700" : "text-orange-700"}`, children: [
          "R",
          (income - expenses).toFixed(2)
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(Card, { className: "mb-8", children: [
      /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { children: "Spending by Category" }),
        /* @__PURE__ */ jsx(CardDescription, { children: "Click a category to filter transactions" })
      ] }),
      /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs(Button, { variant: filter === "all" ? "default" : "outline", onClick: () => setFilter("all"), className: "mr-2 mb-2", children: [
          "All Categories (",
          transactions.length,
          ")"
        ] }),
        categoryData.map((cat) => {
          const maxTotal = Math.max(...categoryData.map((c) => Math.abs(c.total)));
          const barWidth = Math.abs(cat.total) / maxTotal * 100;
          return /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center", children: [
              /* @__PURE__ */ jsx("button", { onClick: () => setFilter(cat.category), className: `text-left font-semibold hover:text-primary transition-colors ${filter === cat.category ? "text-primary" : "text-primary-dark"}`, children: cat.category }),
              /* @__PURE__ */ jsxs("span", { className: "text-sm text-primary/70", children: [
                cat.count,
                " transactions"
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex items-center gap-4", children: /* @__PURE__ */ jsx("div", { className: "flex-1 bg-gray-200 rounded-full h-6 overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "bg-accent h-full flex items-center justify-end pr-2", style: {
              width: `${barWidth}%`
            }, children: /* @__PURE__ */ jsxs("span", { className: "text-xs font-bold text-white", children: [
              "R",
              Math.abs(cat.total).toFixed(2)
            ] }) }) }) })
          ] }, cat.category);
        })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsxs(CardTitle, { children: [
          "Transactions ",
          filter !== "all" && `- ${filter}`
        ] }),
        /* @__PURE__ */ jsxs(CardDescription, { children: [
          filteredTransactions.length,
          " transactions"
        ] })
      ] }),
      /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsx("div", { className: "space-y-2", children: filteredTransactions.map((txn) => /* @__PURE__ */ jsxs("div", { className: "border-b border-primary/10 py-3 flex justify-between items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsx("p", { className: "font-semibold text-primary-dark", children: txn.description }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-4 text-sm text-primary/60 mt-1", children: [
            /* @__PURE__ */ jsx("span", { children: new Date(txn.transaction_date).toLocaleDateString() }),
            /* @__PURE__ */ jsx("span", { className: "px-2 py-0.5 bg-light rounded text-primary text-xs", children: txn.category })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: `text-lg font-bold ${txn.amount >= 0 ? "text-green-600" : "text-red-600"}`, children: [
          txn.amount >= 0 ? "+" : "",
          "R",
          txn.amount.toFixed(2)
        ] })
      ] }, txn.id)) }) })
    ] })
  ] }) });
}
export {
  AnalysisPage as component
};
