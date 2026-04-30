# Smart Queue Management System (SQMS)
React + Vite + Appwrite — Deployable on Render as a Static Site

## Quick Start
```bash
npm install
cp .env.example .env.local   # fill in Appwrite credentials
npm run dev
```

## Appwrite Setup

### 1. Create Project & Database
- Go to cloud.appwrite.io → Create project → Create database
- Copy Project ID and Database ID to .env.local

### 2. Create Collections

**admins** — Attributes: username (String), password (String), service_table (String)
Insert admin docs:
  - assessmentadmin / <password> / assessment_window
  - postingadmin   / <password> / posting_unholding_account
  - cashieradmin   / <password> / cashier_service
  - othersadmin    / <password> / other_service
  - registrationadmin / <password> / all_services

**assessment_window, posting_unholding_account, cashier_service, other_service**
Each needs: queuenumber (Integer), name (String), contactnumber (String),
sms_sent (Boolean), sms_registered_sent (Boolean), sms_near_sent (Boolean),
sms_next_sent (Boolean), current_serving (Boolean), sms_sent_time (String, optional)

**user_queue_tracking** — contactnumber (String), service_collection (String)

### 3. Permissions
Set Read/Create/Update/Delete = Any for all queue collections and tracking.
For admins: Read = Any, Write = None.

### 4. Add Web Platform
Appwrite Console → Project Settings → Platforms → Add Web:
- Add your Render domain AND localhost

## Deploy on Render
1. Push to GitHub
2. Render → New Static Site → connect repo
3. Build Command: npm install && npm run build
4. Publish Directory: dist
5. Add all VITE_ env vars in Render dashboard

## Admin Roles
- all_services → Registration Admin (registers to any window)
- assessment_window → Assessment Admin
- posting_unholding_account → Posting Admin
- cashier_service → Cashier Admin
- other_service → Others Admin

## Routes
- / — Home
- /queue-display — Live queue (auto-refresh 3s)
- /register — Registration (admin must be logged in)
- /admin/login — Admin login
- /admin/dashboard — Queue management (window admins)
