# PostHog Reverse Proxy

A Cloudflare Workers-based reverse proxy for PostHog that helps bypass ad blockers.

## Why?

Many popular ad blockers (uBlock Origin, AdBlock Plus, etc.) block PostHog's analytics endpoints, causing analytics data to be lost. By routing PostHog requests through your own domain, this reverse proxy helps ensure your analytics data is collected without being blocked.

## Setup

1. Create a `wrangler.toml` file in the project root:

```toml
name = "your-proxy-name"
main = "src/proxy.ts"
compatibility_date = "2024-01-01"

[vars]
API_HOST = "app.posthog.com"
ASSET_HOST = "cdn.posthog.com"
```

2. Install dependencies:
```bash
npm install
```

## Development

Run the local dev server:
```bash
npm run dev
```

## Deployment

Deploy to Cloudflare Workers:
```bash
npm run deploy
```

## Configuration

The proxy uses two environment variables:
- `API_HOST` - The PostHog API endpoint (e.g., `app.posthog.com`)
- `ASSET_HOST` - The PostHog static assets CDN (e.g., `cdn.posthog.com`)

Set these in your `wrangler.toml` or via Cloudflare dashboard.

## Usage with PostHog

After deploying, point your PostHog SDK to your custom domain:

```javascript
// Example with posthog-node
import { PostHog } from 'posthog'

const posthog = new PostHog('YOUR_API_KEY', {
  host: 'https://your-worker.your-username.workers.dev', // Your deployed proxy URL
})
```

## Generating Types

For TypeScript type support:
```bash
npm run cf-typegen
```

