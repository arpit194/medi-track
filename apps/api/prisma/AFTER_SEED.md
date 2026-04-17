# After Seeding

## What was seeded

| | Count |
|---|---|
| Users | 3 |
| Sessions | 8 (2–3 per user) |
| Reports | ~25 (3–4 per session) |
| Extractions | 1 per report (mix of `done`, `pending`, `failed`) |

## Demo login

```
Email:    demo@example.com
Password: password123
```

The demo user has 3 sessions:
- **Annual Check-up 2024** — CBC, lipid profile, prescription (3 reports)
- **Cardiac Screening** — ECG, troponin, echo, prescription (4 reports)
- **Post-surgery Follow-up** — post-op CBC, X-ray, antibiotics (3 reports)

## What to do next (manual steps)

### 1. Test the Sessions page
- Log in as `demo@example.com`
- You should see 3 session cards with correct report counts
- Try creating, editing, and deleting a session

### 2. Test report upload
- Open a session → upload a new report (PDF)
- Extraction should trigger automatically and poll until `done` or `failed`

### 3. Test report detail
- Open any report with status `done`
- Extracted rows table should show parameters, values, flags
- Summary text should appear below the table

### 4. Test comparison
- Open a report → click Compare
- Select a second report from the same user
- Wait for comparison result to appear

### 5. Test share links
- Create a share link for one or more reports
- Open the public `/s/:token` URL in an incognito window
- Verify it loads without authentication

### 6. Test other users
The seed also created:
- `priya@example.com / password123` — 2 sessions (Diabetes, Thyroid)
- `arjun@example.com / password123` — 3 sessions (Pregnancy, Vitamin D, Allergy)

These are useful for verifying that users cannot access each other's data.

## Re-running the seed

The seed uses `upsert` for users (keyed on email), so re-running it is safe for users but will **duplicate** sessions and reports. To fully reset:

```bash
# Drop all tables and recreate schema
echo "DROP SCHEMA public CASCADE; CREATE SCHEMA public;" | npx prisma db execute --stdin

# Re-apply migrations
npx prisma migrate deploy

# Re-seed
npx prisma db seed
```
