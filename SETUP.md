# Casers Group ERP — Setup Guide

## Stack
- **Frontend**: React 18 + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **Auth**: Supabase Auth (email/password)
- **Access Control**: Row-Level Security (RLS) via `get_user_role()`

---

## Step 1 — Run the Database Schema

1. Go to your Supabase project → **SQL Editor**
2. Open `SCHEMA_AND_RLS.sql` from this folder
3. Paste the entire file and click **Run**

This creates all tables, the auto-profile trigger, the RLS helper function, all policies, and enables Realtime on all tables.

---

## Step 2 — Confirm Supabase Auth Settings

1. Supabase Dashboard → **Authentication → Settings**
2. Make sure **Email provider** is enabled
3. (Optional) Disable email confirmation for internal use:
   - Auth → Settings → **Confirm email** → toggle off

---

## Step 3 — Run the App Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

The app runs at `http://localhost:5173`

---

## Step 4 — First Login & Admin Setup

1. Sign up with your email (you'll be assigned `staff` role automatically)
2. In Supabase → **Table Editor → profiles**, find your row
3. Manually set `role = 'admin'` for yourself
4. Log out and log back in
5. You can now use **User Management** to assign roles to all other users

---

## Roles & Permissions

| Role    | Projects      | Finance       | Pipeline      | HR Issues     | Report | Users |
|---------|---------------|---------------|---------------|---------------|--------|-------|
| Admin   | Full access   | Full access   | Full access   | Full access   | ✓      | ✓     |
| Finance | Read-only     | Full access   | Read-only     | Read-only     | —      | —     |
| HR      | Read-only     | Read-only     | Read-only     | Full access   | —      | —     |
| Biz Dev | Edit/Create   | Read-only     | Full access   | Read-only     | —      | —     |
| PM      | Full access   | Read-only     | Read-only     | Read-only     | ✓      | —     |
| Staff   | Read-only     | Read-only     | Read-only     | Read-only     | —      | —     |

---

## Deploy to Production (Netlify / Vercel)

```bash
npm run build
# Outputs to /dist — deploy that folder
```

**Netlify**: Drag-and-drop `/dist` folder at app.netlify.com  
**Vercel**: `npx vercel --prod` from project root  

No environment variables needed — Supabase keys are embedded in the source (they're public anon keys, safe for client-side use; security is enforced by RLS).

---

## Folder Structure

```
casers-erp/
├── index.html
├── vite.config.js
├── package.json
├── SCHEMA_AND_RLS.sql       ← Run this in Supabase first
├── SETUP.md                 ← This file
└── src/
    ├── index.jsx
    ├── App.jsx              ← Root: auth guard + layout + routing
    ├── lib/
    │   ├── supabase.jsx     ← Supabase client
    │   └── activity.jsx     ← Activity log helper
    ├── hooks/
    │   └── useAuth.jsx      ← Auth context + profile
    └── components/
        ├── auth/
        │   ├── AuthPage.jsx         ← Login / Signup
        │   └── UserManagement.jsx   ← Admin: assign roles
        ├── layout/
        │   ├── Sidebar.jsx          ← (unused; layout is in App.jsx)
        │   └── UI.jsx               ← Shared: Badge, Modal, Table, Btn, etc.
        ├── dashboard/
        │   └── Dashboard.jsx        ← KPI cards + chart + activity feed
        ├── projects/
        │   └── Projects.jsx         ← Client projects CRUD
        ├── finance/
        │   └── Finance.jsx          ← Invoices / receivables / payables
        ├── pipeline/
        │   └── Pipeline.jsx         ← Biz dev leads pipeline
        ├── hr/
        │   └── HR.jsx               ← HR & admin issue tracker
        └── reports/
            └── ExecutiveReport.jsx  ← Auto-generated weekly BLUF
```

---

## Supabase Config Used

```
Project URL:  https://uylcblxkavcurjoyidev.supabase.co
Anon Key:     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Realtime

All tables broadcast changes via Supabase Realtime. The Dashboard activity feed, Projects, Finance, HR, and Pipeline tables all update live across users without a page refresh.

---

## Key Business Logic

- **Overdue detection**: Finance items where `due_date < today` and `status != 'paid'` are automatically shown as overdue in the UI
- **Weighted pipeline**: `expected_value × (probability / 100)` — shown on Dashboard and Pipeline module
- **At-Risk projects**: Any project with `health = 'at_risk'` is flagged in red on the Dashboard and Executive Report
- **Activity logging**: All INSERT / UPDATE / DELETE operations are logged to `activity_logs` and shown in the Dashboard feed
