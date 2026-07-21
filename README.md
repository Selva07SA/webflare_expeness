# Webflar Expense

A group expense tracker built with **Next.js 16 · TypeScript · Tailwind CSS** using **Google Sheets as the database**.

---

## Quick Start

### 1. Clone / download and install dependencies

```bash
npm install
```

### 2. Set up Google Sheets as your database

**Step 1 – Create a Google Sheet**
- Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
- Rename the first sheet tab to **`Expenses`**.
- Copy the Spreadsheet ID from the URL:
  `https://docs.google.com/spreadsheets/d/**SPREADSHEET_ID**/edit`

**Step 2 – Enable Google Sheets API**
- Visit [Google Cloud Console](https://console.cloud.google.com/).
- Create a project → APIs & Services → Enable **Google Sheets API**.

**Step 3 – Create a Service Account**
- Go to APIs & Services → Credentials → Create Credentials → **Service Account**.
- After creation, click the account → Keys → Add Key → JSON.
- Download the JSON file.

**Step 4 – Share the Sheet**
- Open the downloaded JSON. Copy the `client_email` value.
- Share your Google Sheet with that email (Editor access).

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
GOOGLE_SHEETS_ID=your_spreadsheet_id_here
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> **Tip:** Copy the `private_key` value from the JSON file — keep the `\n` characters exactly as-is, wrapped in double quotes.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Features

- **Dashboard** — Live total and full expense history table
- **Add expense** — Modal form with date, name, purpose, payment mode, amount
- **Delete expense** — One-click row deletion (updates Google Sheet instantly)
- **Sidebar** — Home, create group, add member navigation
- **Responsive** — Mobile-first design matching the original mockup
- **Google Sheets DB** — All data stored in your own spreadsheet, no extra database needed

## Project Structure

```
webflar-expense/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Dashboard page
│   ├── globals.css         # Global styles
│   └── api/
│       └── expenses/
│           ├── route.ts        # GET all / POST new
│           └── [id]/route.ts   # DELETE by id
├── components/
│   ├── Header.tsx          # Top navigation bar
│   ├── Sidebar.tsx         # Slide-in menu
│   ├── ExpenseTable.tsx    # Data table
│   └── AddExpenseModal.tsx # Add expense form
├── lib/
│   └── sheets.ts           # Google Sheets API helper
└── types/
    └── expense.ts          # TypeScript interfaces
```

## Deploy to Vercel

```bash
npx vercel
```

Add your three environment variables in the Vercel project settings.
