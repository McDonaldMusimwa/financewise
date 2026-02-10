import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { C as Card, a as CardHeader, b as CardTitle, c as CardDescription, B as Button, d as CardContent } from "./button-Ddae-I1M.js";
import { g as getStatements, u as uploadStatement } from "./statements-D3l7dsiH.js";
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
import "@tanstack/react-router";
import "./polyfills-Ch4aLodV.js";
function Statements() {
  const {
    user,
    isLoaded
  } = useUser();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const fileInputRef = useRef(null);
  const [statements, setStatements] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (user?.id) {
      loadStatements();
    }
  }, [user?.id]);
  async function loadStatements() {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await getStatements({
        data: user.id
      });
      setStatements(data || []);
    } catch (error) {
      console.error("Error loading statements:", error);
    } finally {
      setLoading(false);
    }
  }
  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    if (!file.name.endsWith(".csv")) {
      alert("Please upload a CSV file");
      return;
    }
    setUploading(true);
    setUploadProgress("Uploading file...");
    try {
      console.log("Starting upload for file:", file.name);
      const fileContent = await file.text();
      setUploadProgress("Parsing transactions...");
      const result = await uploadStatement({
        data: {
          fileName: file.name,
          fileContent,
          userId: user.id,
          bankName: "User Bank",
          period: (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
          })
        }
      });
      console.log("Upload successful:", result);
      setUploadProgress(`Success! Processed ${result.transactionCount} transactions`);
      setTimeout(() => {
        setUploadProgress("");
        setUploading(false);
        loadStatements();
      }, 2e3);
    } catch (error) {
      console.error("Upload error details:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setUploadProgress(`Error: ${errorMessage}`);
      setTimeout(() => setUploadProgress(""), 5e3);
      setUploading(false);
    }
  }
  if (!isLoaded) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx("p", { className: "text-xl text-primary", children: "Loading..." }) });
  }
  if (!user) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-screen", children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsx(CardTitle, { children: "Access Denied" }),
      /* @__PURE__ */ jsx(CardDescription, { children: "Please sign in to view this page" })
    ] }) }) });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-white p-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8 flex justify-between items-center", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-primary-dark mb-2", children: "Bank Statements" }),
        /* @__PURE__ */ jsx("p", { className: "text-lg text-primary", children: "View and manage your uploaded bank statements" })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("input", { ref: fileInputRef, type: "file", accept: ".csv", onChange: handleFileUpload, className: "hidden" }),
        /* @__PURE__ */ jsx(Button, { size: "lg", variant: "default", onClick: () => fileInputRef.current?.click(), disabled: uploading, children: uploading ? "Uploading..." : "Upload New Statement" })
      ] })
    ] }),
    uploadProgress && /* @__PURE__ */ jsx("div", { className: "mb-6 p-4 bg-light border-2 border-primary rounded-lg", children: /* @__PURE__ */ jsx("p", { className: "text-primary-dark font-medium", children: uploadProgress }) }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-6 mb-8", children: [
      /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg", children: "Total Statements" }),
        /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold text-primary mt-2", children: statements.length })
      ] }) }),
      /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg", children: "Processed" }),
        /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold text-green-600 mt-2", children: statements.filter((s) => s.status === "completed").length })
      ] }) }),
      /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg", children: "Processing" }),
        /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold text-accent-dark mt-2", children: statements.filter((s) => s.status === "processing").length })
      ] }) }),
      /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { className: "text-lg", children: "Total Transactions" }),
        /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold text-primary mt-2", children: statements.reduce((sum, s) => sum + (s.total_transactions || 0), 0) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsx(CardTitle, { children: "Your Statements" }),
        /* @__PURE__ */ jsx(CardDescription, { children: "Click on any statement to view detailed analysis" })
      ] }),
      /* @__PURE__ */ jsx(CardContent, { children: loading ? /* @__PURE__ */ jsx("p", { className: "text-center py-8 text-primary", children: "Loading statements..." }) : statements.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-center py-8 text-primary", children: "No statements uploaded yet. Upload your first CSV statement to get started!" }) : /* @__PURE__ */ jsx("div", { className: "space-y-4", children: statements.map((statement) => /* @__PURE__ */ jsxs("div", { className: "border-2 border-primary/20 rounded-lg p-6 hover:border-primary hover:shadow-md transition-all cursor-pointer", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-start mb-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-primary-dark mb-1", children: statement.bank_name || "Bank Statement" }),
            /* @__PURE__ */ jsx("p", { className: "text-primary/70", children: statement.statement_period || "N/A" })
          ] }),
          /* @__PURE__ */ jsx("span", { className: `px-4 py-1 rounded-full text-sm font-semibold ${statement.status === "completed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`, children: statement.status === "completed" ? "Processed" : "Processing" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-4 mb-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm text-primary/60 mb-1", children: "Upload Date" }),
            /* @__PURE__ */ jsx("p", { className: "font-semibold text-primary-dark", children: new Date(statement.upload_date).toLocaleDateString() })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm text-primary/60 mb-1", children: "Transactions" }),
            /* @__PURE__ */ jsx("p", { className: "font-semibold text-primary-dark", children: statement.total_transactions })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm text-primary/60 mb-1", children: "File" }),
            /* @__PURE__ */ jsx("p", { className: "font-semibold text-primary-dark text-sm truncate", children: statement.file_name })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx("a", { href: `/analysis/${statement.id}`, children: /* @__PURE__ */ jsx(Button, { size: "sm", variant: "default", children: "View Analysis" }) }),
          /* @__PURE__ */ jsx(Button, { size: "sm", variant: "outline", children: "Download" }),
          /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", children: "Delete" })
        ] })
      ] }, statement.id)) }) })
    ] }),
    /* @__PURE__ */ jsxs(Card, { className: "mt-8 bg-light", children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "How to Upload Statements" }) }),
      /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("ol", { className: "list-decimal list-inside space-y-2 text-primary-dark", children: [
        /* @__PURE__ */ jsx("li", { children: 'Click the "Upload New Statement" button' }),
        /* @__PURE__ */ jsx("li", { children: "Select your bank statement file (CSV format)" }),
        /* @__PURE__ */ jsx("li", { children: "Our system will automatically process and categorize transactions" }),
        /* @__PURE__ */ jsx("li", { children: "Review the processed data in the analysis page" })
      ] }) })
    ] })
  ] }) });
}
export {
  Statements as component
};
