import { useNavigate, useLocation, ScriptOnce, createRootRoute, Outlet, HeadContent, Scripts, Link, createFileRoute, lazyRouteComponent, createRouter } from "@tanstack/react-router";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { ClerkProvider as ClerkProvider$1, SignedIn, UserButton, SignedOut, SignInButton } from "@clerk/clerk-react";
import React__default, { useTransition, useEffect } from "react";
import { buildErrorThrower } from "@clerk/shared/error";
import { getEnvVariable } from "@clerk/shared/getEnvVariable";
import { isTruthy } from "@clerk/shared/underscore";
import { g as getStartContext } from "../server.js";
const getGlobalStartContext = () => {
  const context = getStartContext().contextAfterGlobalMiddlewares;
  if (!context) {
    throw new Error(`Global context not set yet, you are calling getGlobalStartContext() before the global middlewares are applied.`);
  }
  return context;
};
var isClient = () => typeof window !== "undefined";
buildErrorThrower({
  packageName: "@clerk/tanstack-react-start"
});
var ClerkOptionsCtx = React__default.createContext(void 0);
ClerkOptionsCtx.displayName = "ClerkOptionsCtx";
var ClerkOptionsProvider = (props) => {
  const { children, options } = props;
  return /* @__PURE__ */ jsx(ClerkOptionsCtx.Provider, { value: { value: options }, children });
};
var useAwaitableNavigate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const resolveFunctionsRef = React__default.useRef([]);
  const resolveAll = () => {
    resolveFunctionsRef.current.forEach((resolve) => resolve());
    resolveFunctionsRef.current.splice(0, resolveFunctionsRef.current.length);
  };
  const [_, startTransition] = useTransition();
  React__default.useEffect(() => {
    resolveAll();
  }, [location]);
  return (options) => {
    return new Promise((res) => {
      startTransition(() => {
        resolveFunctionsRef.current.push(res);
        res(navigate(options));
      });
    });
  };
};
var getPublicEnvVariables = () => {
  const getValue = (name) => {
    return getEnvVariable(`VITE_${name}`) || getEnvVariable(name);
  };
  return {
    publishableKey: getValue("CLERK_PUBLISHABLE_KEY"),
    domain: getValue("CLERK_DOMAIN"),
    isSatellite: isTruthy(getValue("CLERK_IS_SATELLITE")),
    proxyUrl: getValue("CLERK_PROXY_URL"),
    signInUrl: getValue("CLERK_SIGN_IN_URL"),
    signUpUrl: getValue("CLERK_SIGN_UP_URL"),
    clerkJsUrl: getValue("CLERK_JS_URL") || getValue("CLERK_JS"),
    clerkJsVariant: getValue("CLERK_JS_VARIANT"),
    clerkJsVersion: getValue("CLERK_JS_VERSION"),
    telemetryDisabled: isTruthy(getValue("CLERK_TELEMETRY_DISABLED")),
    telemetryDebug: isTruthy(getValue("CLERK_TELEMETRY_DEBUG")),
    afterSignInUrl: getValue("CLERK_AFTER_SIGN_IN_URL"),
    afterSignUpUrl: getValue("CLERK_AFTER_SIGN_UP_URL"),
    newSubscriptionRedirectUrl: getValue("CLERK_CHECKOUT_CONTINUE_URL")
  };
};
var pickFromClerkInitState = (clerkInitState) => {
  const {
    __clerk_ssr_state,
    __publishableKey,
    __proxyUrl,
    __domain,
    __isSatellite,
    __signInUrl,
    __signUpUrl,
    __afterSignInUrl,
    __afterSignUpUrl,
    __clerkJSUrl,
    __clerkJSVersion,
    __telemetryDisabled,
    __telemetryDebug,
    __signInForceRedirectUrl,
    __signUpForceRedirectUrl,
    __signInFallbackRedirectUrl,
    __signUpFallbackRedirectUrl
  } = clerkInitState || {};
  return {
    clerkSsrState: __clerk_ssr_state,
    publishableKey: __publishableKey,
    proxyUrl: __proxyUrl,
    domain: __domain,
    isSatellite: !!__isSatellite,
    signInUrl: __signInUrl,
    signUpUrl: __signUpUrl,
    afterSignInUrl: __afterSignInUrl,
    afterSignUpUrl: __afterSignUpUrl,
    clerkJSUrl: __clerkJSUrl,
    clerkJSVersion: __clerkJSVersion,
    telemetry: {
      disabled: __telemetryDisabled,
      debug: __telemetryDebug
    },
    signInForceRedirectUrl: __signInForceRedirectUrl,
    signUpForceRedirectUrl: __signUpForceRedirectUrl,
    signInFallbackRedirectUrl: __signInFallbackRedirectUrl,
    signUpFallbackRedirectUrl: __signUpFallbackRedirectUrl
  };
};
var mergeWithPublicEnvs = (restInitState) => {
  return {
    ...restInitState,
    publishableKey: restInitState.publishableKey || getPublicEnvVariables().publishableKey,
    domain: restInitState.domain || getPublicEnvVariables().domain,
    isSatellite: restInitState.isSatellite || getPublicEnvVariables().isSatellite,
    signInUrl: restInitState.signInUrl || getPublicEnvVariables().signInUrl,
    signUpUrl: restInitState.signUpUrl || getPublicEnvVariables().signUpUrl,
    afterSignInUrl: restInitState.afterSignInUrl || getPublicEnvVariables().afterSignInUrl,
    afterSignUpUrl: restInitState.afterSignUpUrl || getPublicEnvVariables().afterSignUpUrl,
    clerkJSUrl: restInitState.clerkJSUrl || getPublicEnvVariables().clerkJsUrl,
    clerkJSVersion: restInitState.clerkJSVersion || getPublicEnvVariables().clerkJsVersion,
    signInForceRedirectUrl: restInitState.signInForceRedirectUrl,
    clerkJSVariant: restInitState.clerkJSVariant || getPublicEnvVariables().clerkJsVariant
  };
};
var SDK_METADATA = {
  name: "@clerk/tanstack-react-start",
  version: "0.29.1"
};
var awaitableNavigateRef = { current: void 0 };
function ClerkProvider({ children, ...providerProps }) {
  const awaitableNavigate = useAwaitableNavigate();
  const clerkInitialState = getGlobalStartContext()?.clerkInitialState ?? {};
  useEffect(() => {
    awaitableNavigateRef.current = awaitableNavigate;
  }, [awaitableNavigate]);
  const clerkInitState = isClient() ? window.__clerk_init_state : clerkInitialState;
  const { clerkSsrState, ...restInitState } = pickFromClerkInitState(clerkInitState?.__internal_clerk_state);
  const mergedProps = {
    ...mergeWithPublicEnvs(restInitState),
    ...providerProps
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(ScriptOnce, { children: `window.__clerk_init_state = ${JSON.stringify(clerkInitialState)};` }),
    /* @__PURE__ */ jsx(ClerkOptionsProvider, { options: mergedProps, children: /* @__PURE__ */ jsx(
      ClerkProvider$1,
      {
        initialState: clerkSsrState,
        sdkMetadata: SDK_METADATA,
        routerPush: (to) => awaitableNavigateRef.current?.({
          to,
          replace: false
        }),
        routerReplace: (to) => awaitableNavigateRef.current?.({
          to,
          replace: true
        }),
        ...mergedProps,
        children
      }
    ) })
  ] });
}
ClerkProvider.displayName = "ClerkProvider";
const Route$5 = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8"
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      },
      {
        title: "BankStatement Reader"
      }
    ]
  }),
  component: RootComponent
});
function RootComponent() {
  return /* @__PURE__ */ jsx(ClerkProvider, { children: /* @__PURE__ */ jsxs(RootDocument, { children: [
    /* @__PURE__ */ jsx(NavigationBar, {}),
    /* @__PURE__ */ jsx(Outlet, {})
  ] }) });
}
function NavigationBar() {
  return /* @__PURE__ */ jsx("nav", { className: "bg-primary shadow-md", children: /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center h-16", children: [
    /* @__PURE__ */ jsx(
      Link,
      {
        to: "/",
        className: "text-2xl font-bold text-light hover:text-accent transition-colors",
        children: "💰 BankStatement Reader"
      }
    ),
    /* @__PURE__ */ jsx(SignedIn, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-8", children: [
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/dashboard",
          className: "text-light hover:text-accent font-medium transition-colors",
          activeProps: {
            className: "text-accent font-bold"
          },
          children: "Dashboard"
        }
      ),
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/statements",
          className: "text-light hover:text-accent font-medium transition-colors",
          activeProps: {
            className: "text-accent font-bold"
          },
          children: "Statements"
        }
      ),
      /* @__PURE__ */ jsx(
        Link,
        {
          to: "/budgets",
          className: "text-light hover:text-accent font-medium transition-colors",
          activeProps: {
            className: "text-accent font-bold"
          },
          children: "Budgets"
        }
      ),
      /* @__PURE__ */ jsx(UserButton, { afterSignOutUrl: "/" })
    ] }) }),
    /* @__PURE__ */ jsx(SignedOut, { children: /* @__PURE__ */ jsx(SignInButton, { mode: "modal", children: /* @__PURE__ */ jsx("button", { className: "bg-accent text-primary-dark px-6 py-2 rounded-md font-semibold hover:bg-accent-dark transition-colors", children: "Sign In" }) }) })
  ] }) }) });
}
function RootDocument({ children }) {
  return /* @__PURE__ */ jsxs("html", { children: [
    /* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }),
    /* @__PURE__ */ jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
const $$splitComponentImporter$4 = () => import("./statements-BA6LzgkX.js");
const Route$4 = createFileRoute("/statements")({
  component: lazyRouteComponent($$splitComponentImporter$4, "component"),
  loader: async ({
    context
  }) => {
    return {
      statements: []
    };
  }
});
const $$splitComponentImporter$3 = () => import("./dashboard-BzcCMlhG.js");
const Route$3 = createFileRoute("/dashboard")({
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./budgets-BicaHGnc.js");
const Route$2 = createFileRoute("/budgets")({
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./index-BZaP6ovu.js");
const Route$1 = createFileRoute("/")({
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./analysis._statementId-BE-HbcLD.js");
const Route = createFileRoute("/analysis/$statementId")({
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const StatementsRoute = Route$4.update({
  id: "/statements",
  path: "/statements",
  getParentRoute: () => Route$5
});
const DashboardRoute = Route$3.update({
  id: "/dashboard",
  path: "/dashboard",
  getParentRoute: () => Route$5
});
const BudgetsRoute = Route$2.update({
  id: "/budgets",
  path: "/budgets",
  getParentRoute: () => Route$5
});
const IndexRoute = Route$1.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$5
});
const AnalysisStatementIdRoute = Route.update({
  id: "/analysis/$statementId",
  path: "/analysis/$statementId",
  getParentRoute: () => Route$5
});
const rootRouteChildren = {
  IndexRoute,
  BudgetsRoute,
  DashboardRoute,
  StatementsRoute,
  AnalysisStatementIdRoute
};
const routeTree = Route$5._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
  const router2 = createRouter({
    routeTree,
    scrollRestoration: true
  });
  return router2;
}
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  Route as R,
  router as r
};
