# Ledgerly
**A browser-based operations dashboard for a small freelance studio.** Built by Carlos Tariche with AI-assisted development.

Northstar Studio is a fictional business. Its owner needs to answer two questions at the end of a month. How much did the studio keep after expenses? Which invoices still need follow-up?

## Run the demo

Download and extract the repository, then open [dist/index.html](dist/index.html) in a modern browser. No installation or sign-in is required. For a consistent local storage origin, run `python -m http.server 8000 --directory dist` from the project root and visit http://localhost:8000.

## Try a payment

1. Start on **Overview**. The sample month has $12,480 in revenue, $3,460 in expenses and $9,020 in profit.
2. Choose **Review unpaid** to see $5,100 across three invoices, regardless of issue month.
3. Open the $950 invoice, choose **Set payment date to today**, and save.
4. Return to **Overview**. Revenue increases to $13,430, profit to $9,970, and outstanding invoices fall to $4,150.
5. Use **Workspace** to export financial activity as CSV or restore the sample records.

## Design decisions

- A payment counts toward revenue in the month received. Invoices are listed by issue date. Outstanding balances span all months.
- The chart and accessible monthly table share the same seven months of data.
- The client directory links invoices by ID so a client rename carries through to past records. A client with linked invoices cannot be deleted.
- Sample dates roll forward with the current month. The browser stores changes locally. Demo reset replaces local records.

## Implementation and checks

Plain HTML, CSS, JavaScript and Canvas. The frontend has no build step or third-party runtime dependencies. Run `node test.cjs` for smoke tests of invoice states, filtering, payment recognition, expenses and month isolation using lightweight DOM stubs.

This portfolio prototype has no backend, payment processing or multi-user access. Use fictional data. CSV exports contain invoice and expense records and should be handled accordingly.

DM Sans is included under the [SIL Open Font License](dist/OFL.txt).
