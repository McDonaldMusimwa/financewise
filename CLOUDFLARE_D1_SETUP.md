# Cloudflare D1 Setup Guide

## Prerequisites
- Cloudflare account
- Wrangler CLI installed (`npm install -g wrangler`)
- Authenticated with Cloudflare (`wrangler auth login`)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Create D1 Database
```bash
wrangler d1 create financewise-db
```

After running this command, copy the database ID and update `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "financewise-db"
database_id = "your-actual-database-id-here"
```

### 3. Run Initial Migration
```bash
# For production database
wrangler d1 execute financewise-db --file=./migrations/001_initial.sql

# For local development database
wrangler d1 execute financewise-db --local --file=./migrations/001_initial.sql
```

### 4. Development
For local development with D1:
```bash
wrangler dev
```

This will start your app with a local D1 database instance.

### 5. Environment Variables
Set the following in your Cloudflare Workers dashboard or via Wrangler:

```bash
# For Clerk authentication
wrangler secret put CLERK_PUBLISHABLE_KEY
wrangler secret put CLERK_SECRET_KEY

# For Cloudflare R2 (file storage)
wrangler secret put CLOUDFLARE_R2_ACCOUNT_ID
wrangler secret put CLOUDFLARE_R2_ACCESS_KEY_ID
wrangler secret put CLOUDFLARE_R2_SECRET_ACCESS_KEY
wrangler secret put CLOUDFLARE_R2_BUCKET_NAME
```

### 6. Deploy to Production
```bash
npm run build
npm run deploy
```

## Database Management

### Creating New Migrations
1. Create a new SQL file in `/migrations/` folder
2. Run the migration:
   ```bash
   wrangler d1 execute financewise-db --file=./migrations/your-migration.sql
   ```

### Viewing Database Content
```bash
# List tables
wrangler d1 execute financewise-db --command="SELECT name FROM sqlite_master WHERE type='table';"

# View statements
wrangler d1 execute financewise-db --command="SELECT * FROM statements LIMIT 10;"

# View transactions
wrangler d1 execute financewise-db --command="SELECT * FROM transactions LIMIT 10;"
```

## Development vs Production

### Development
- Uses local D1 database with `wrangler dev`
- Local file storage for CSV files
- Run with: `wrangler dev`

### Production
- Uses Cloudflare D1 database
- Uses Cloudflare R2 for file storage
- Deployed to Cloudflare Pages/Workers

## Migration from SQLite
Your existing database schema is compatible with D1 since D1 is SQLite. However, you'll need to:

1. Export your existing data:
   ```sql
   -- Export statements
   SELECT * FROM statements;
   
   -- Export transactions  
   SELECT * FROM transactions;
   ```

2. Import into D1:
   ```bash
   wrangler d1 execute financewise-db --file=./data-export.sql
   ```

## Troubleshooting

### Common Issues
1. **Database binding not found**: Make sure `wrangler.toml` has the correct database_id
2. **Local development issues**: Use `wrangler dev` instead of `npm run dev`
3. **Migration errors**: Check SQL syntax and ensure proper ordering of migrations

### Logs
View logs for debugging:
```bash
wrangler tail
```