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
4. **Task 1 ("Cancel subscription")**: Participant executes Task 1 on Planora. Completion advances automatically after confirmation, or the participant can skip the task.
5. **Task 2 ("Delete account")**: Participant executes Task 2 on Planora. Completion advances automatically after confirmation, or the participant can skip the task.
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

---

## Variant B (Dark Patterns)

Variant B uses the same UI shell, tokens and components as Variant A. It is selected by `?v=B`, `STUDY_CONFIG.FORCED_VARIANT = 'B'`, or the balanced `assign_variant()` RPC. Variant A code paths are unchanged.

Dark patterns are organised by the five strategies of Gray et al. (2018): **NAG** Nagging, **OBS** Obstruction, **SNK** Sneaking, **UI** Interface Interference, **FA** Forced Action. The step-to-class map lives in `src/darkPatternMap.ts`, and every step logs a `dark_step` event (`{ s: 'C5', c: 'NAG|FA|UI' }`) for per-pattern analysis.

### Task 1: Cancel subscription (C0 to C10)
C0 dashboard upgrade banner → C1 Settings > "Plan & Perks" (no cancel button) → C2 "Manage plan" (upgrade / downgrade / custom deal, exit link last) → C3 guilt + loss framing → C4 mandatory reason → C5 tailored counter-offer + countdown → C6 forced acknowledgements + pre-ticked trick checkbox → C7 first confirm (colours swapped) → C8 typed "CANCEL" → C9 "Cancellation pending" → C10 mock inbox: click the buried "confirm your cancellation request" link. **Task completes at C10.**

### Task 2: Delete account (D0 to D7)
D0 Account tab > collapsed "Advanced" > "Close workspace" → D1 decision page with loss framing and alternatives (deactivate / export) → D2 mandatory reason + support nudge → D3 single captcha (one purple Verify button) → D4 five bundled consents → D5 typed "DELETE MY WORKSPACE" → D6 "Deletion pending" → D7 mock inbox: click the buried "complete your deletion request" link. The flow has no transfer-ownership or subscription steps. **Task completes at D7.**

### Notes
- Cancellation emails are simulated in an in-app inbox (envelope icon in the top bar). No real email is sent; deletion, like cancellation, is finished from the confirmation email in the inbox.
- `MIN_CLICKS` in `src/study.config.ts` holds the shortest-path click counts per variant (B: 13 and 20), used for `minimum_clicks_required`.
- `MAX_RECORDING_MINUTES` was raised from 8 to 15 because Variant B flows are intentionally long.
- Accepting a retention offer or alternative shows a "demo only" notice and logs a backtrack; nothing is cancelled or deleted.
- Restart / Restore buttons and email links reverse the pending state, as real reactivation flows do.