# Ashby Projects Ticket Forecasting & Ad Pacing

Daily-use ticket trend and forecasting app for Ashby Projects (Nerve Melbourne, Stamina Club, Club Casa, and Standalone Touring Shows).

## Weekly refresh

1. Drop updated files into `data/raw/`:
   - `daily_sales_baseline_summary.json`
   - `eventbrite_daily_ticket_sales.csv`
   - `event_catalogue.csv`
   - `meta_ads/` with the weekly Meta Ads export files
2. Run `npm run import-data`
3. Commit, push, and redeploy

## Local

```bash
npm install
npm run import-data
npm run dev
```

Times are Australia/Melbourne. Revenue is AUD. Historical baseline is Eventbrite only. Eventflo, Oztix and Square door sales are tracked separately.
