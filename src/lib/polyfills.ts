// Polyfill for process.env in Cloudflare Workers
if (typeof globalThis.process === 'undefined') {
  globalThis.process = {
    env: globalThis.env || {}
  };
}