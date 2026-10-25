# Planora — Research Study Platform

A complete, ready-to-run empirical usability research study platform comparing cancellation and account deletion flows. This project serves as **Variant A (Honest Baseline)** with complete interaction logging, tab screen capture, survey instrumentation, and an administrative analysis portal.

---

## 3-Step Setup

The only setup steps required:

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project credentials:
```bash
cp .env.example .env
```
In `.env`:
```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-key"
```

### 2. Run Database Schema
In your Supabase project dashboard, navigate to the **SQL Editor**, open or paste `supabase/schema.sql`, and click **Run**.
This automatically creates:
- Tables: `sessions`, `task_metrics`, `mouse_events`, `survey_responses`
- Private storage bucket: `recordings`
- Security definer function `assign_variant()` (balances participant assignments between A and B)
- Row Level Security (RLS) policies allowing anonymous participant insertions and authenticated researcher access.

### 3. Create One Admin User
In your Supabase dashboard, go to **Authentication &rarr; Users &rarr; Add User** and create an email + password for yourself. You will use this account to log in to `/admin`.

---

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the local server**:
   ```bash
   npm run dev
   ```

3. **Open the study**:
   - Participant study entry: [http://localhost:3000/](http://localhost:3000/)
   - Researcher Admin portal: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Study Routes & Flow

1. **`/` Consent Page**: Academic study disclosure, tab recording notice, device requirements, voluntary agreement.
2. **Variant Assignment**: Evaluates `STUDY_CONFIG.FORCED_VARIANT`, URL parameter `?v=`, or calls `assign_variant()` RPC.
3. **Screen Recording Instruction**: Prompts user to share "This Tab" via `getDisplayMedia` and records video at 800 kbps (up to 8 minutes).
4. **Task 1 ("Cancel subscription")**: Participant executes Task 1 on Planora. Clicks "I'm done" (`data-testid="btn-task-done"`). Mock data resets automatically.
5. **Task 2 ("Delete account")**: Participant executes Task 2 on Planora. Clicks "I'm done".
6. **Upload Screen**: MediaRecorder stops, streams `.webm` blob to private `recordings` bucket with a progress bar and navigation lock.
7. **Survey**: Reusable survey driven by `src/survey.config.json` (sections A–F, single-choice, multi-select, 1-7 ratings, matrix, attention check).
8. **Debrief Page**: Full debrief disclosure and contact email.
9. **`/admin` Portal**:
   - Supabase Auth email/password login.
   - Filterable sessions table with metrics (time, clicks, rage clicks, backtracks, attention check).
   - Session detail view: video player from signed URL, survey answers, log timeline.
   - Spatial mouse heatmap canvas (Heatmap, Click Points, and Path view modes) per session and aggregate across sessions.
   - 1-click CSV exports: `sessions+survey`, `task_metrics`, and `mouse_events`.

---

## Deployment Notes (Vercel / Netlify)

- **HTTPS Required**: The browser's `navigator.mediaDevices.getDisplayMedia` API strictly requires an **HTTPS** origin (or `localhost`). Ensure HTTPS is enabled on your production domain.
- **Environment Variables**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your hosting provider's Environment Variables panel.
- **Single Page App Routing**: If deploying to Netlify, include a `_redirects` file (`/* /index.html 200`). If deploying to Vercel, standard Vite SPA rewrites apply.
