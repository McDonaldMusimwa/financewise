// Global type declarations for Cloudflare Workers environment

declare global {
  const DB: D1Database
  
  namespace globalThis {
    var DB: D1Database | undefined
  }
}

export {};