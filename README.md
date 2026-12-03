This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Contact form delivery

The contact form sends submissions to `ADMIN_EMAIL` through Resend and appends a row to the Google Sheets tab named by `GOOGLE_SHEET_TAB_NAME`. `ADMIN_EMAIL` may contain multiple addresses separated by commas or semicolons. Configure the server-only variables shown in `.env.example`. In Vercel, enter each variable's value without `.env` assignment syntax; `GOOGLE_PRIVATE_KEY` may use `\n` sequences for line breaks.

Enable the Google Sheets API for the service account's project and share the spreadsheet with `GOOGLE_SERVICE_ACCOUNT_EMAIL` with Editor access. Set `GOOGLE_SHEET_ID` to the spreadsheet ID and `GOOGLE_SHEET_TAB_NAME` to the target tab (for example, `ST Lamitech`). The tab columns are appended in this order: Timestamp, Name, Company Name, Email, Phone Number, Product, Message.

The notification subject begins with `ST Lamitech` so it can be identified in a shared inbox.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
