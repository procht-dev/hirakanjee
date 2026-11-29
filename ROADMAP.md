# Hirakanjee — Product & Engineering Roadmap

This document tracks the long-term migration, architecture, and commercial development roadmap for **Hirakanjee** (desktop-first Japanese learning application).

---

## Architecture Decisions
* **Desktop Runtime:** Tauri v2 (Rust backend + React 19 / Vite 8 frontend on OS WebView2/WebKit).
* **Database:** Offline-first local SQLite (`rusqlite`, bundled) with sync-ready columns (`updated_at`, `deleted_at`, `client_event_id`, `SyncMetadata`) for delta sync with Supabase Postgres.
* **Handwriting Grader:** Native Rust ONNX inference (`kanji_ETL9G.onnx`) + `ab_glyph` font-skeleton IoU fallback — zero Python runtime required.
* **AI Tutoring:** Hybrid `AiProvider` trait supporting optional local `llama-server` (offline/free) and authenticated Cloud AI proxy (paid tier), with instant JS offline heuristics preserved as fallback.
* **Accounts & Monetization:** Supabase Auth (Google OAuth + Email/Password) + Supabase Postgres sync + Lemon Squeezy or Paddle (Merchant of Record) for subscriptions and one-time lifetime unlocks.
* **Platform Focus:** Windows-first desktop with portable cross-platform Rust/Tauri code (macOS/Linux later; mobile intentionally deferred until revenue and user base justify it).

---

## Roadmap Phases

### Phase 1 — Tauri v2 Shell & Frontend IPC Bridge
- [x] Scaffold `src-tauri/` (`Cargo.toml`, `tauri.conf.json`, `capabilities/default.json`, `build.rs`)
- [x] Add `src/bridge/tauriBridge.js` mapping `window.db` and `window.ai` to Tauri `invoke()`
- [x] Update `package.json` and `vite.config.js` for Tauri v2 dev & build workflows
- [x] Configure CSP, single-instance lock, and allowlisted external URL opener

### Phase 2 — Offline-First SQLite & SRS 2.0 Engine in Rust
- [x] Port `src/database.js` (6 tables, 14 IPC commands, 9-stage SRS, streaks, mastery) to `src-tauri/src/db.rs`
- [x] Add sync-ready columns (`updated_at`, `deleted_at`, `client_event_id` UUID on `PracticeLogs`, `SyncMetadata`)
- [x] Port all database unit tests to `cargo test`

### Phase 3 — Native Rust ONNX Handwriting Grader
- [x] Port `python/ai_check.py` preprocessing, ONNX CNN inference, script masking, and font-skeleton IoU matching to `src-tauri/src/grader.rs`
- [x] Bundle `kanji_ETL9G.onnx` and `class_labels.json` in `src-tauri/resources/models/`
- [x] Verify grading accuracy parity across Hiragana, Katakana (including lookalike pairs), and Kanji

### Phase 4 — Hybrid AI Tutoring Layer
- [x] Create `src-tauri/src/ai/` with `AiProvider` trait (`local_llama.rs`, `cloud.rs` stub, `json_utils.rs`)
- [x] Port local `llama-server` lifecycle management, prompts, and balanced JSON extraction/sanitization
- [x] Verify graceful offline fallback to `src/services/aiService.js`

### Phase 5 — Electron Retirement & Windows Packaging
- [x] Remove Electron & Python grader artifacts (`main.js`, `preload.js`, `forge.config.js`, `src/database.js`, `python/ai_check.py`)
- [x] Remove Electron/Node-native dependencies (`electron`, `@electron-forge/cli`, `better-sqlite3`, etc.)
- [x] Configure Windows installer bundling (NSIS/MSI) and verify `npm run build` + Rust desktop build

### Phase 6 — Accounts, Cloud Sync & Monetization
- [ ] Supabase Auth integration (Google OAuth via `tauri-plugin-deep-link` PKCE + Email/Password)
- [ ] Secure OS credential storage (`keyring`) for auth tokens; guest-first offline onboarding
- [ ] Bidirectional SQLite ↔ Supabase Postgres delta sync with deterministic conflict resolution:
  - `PracticeLogs`: append-only union by `client_event_id`
  - `LessonProgress` & `progression_exams`: monotonic max (completed/passed never regresses)
  - `CharacterMastery`: latest `last_practiced_at` wins for SRS scheduling
  - `mistake_bank`: per-item merge by `id` + latest `lastMissedAt`
- [ ] Lemon Squeezy / Paddle checkout + webhook Edge Function → `user_entitlements`
- [ ] Signed entitlement verification (with offline grace window) replacing `AI_CONFIG.isPremiumUnlocked`
- [ ] Authenticated Supabase Edge Function Cloud AI proxy with rate limiting

### Phase 7 — Pedagogy, Learning-Method Evolution & Desktop Polish
- [ ] Dedicated Japanese pedagogy & acquisition review (separate research agent) to optimize SRS scheduling (SM-2/FSRS), recall loops, and lesson scaffolding
- [ ] Implement validated learning-method upgrades across character practice, lessons, and reviews
- [ ] Expand curriculum with JLPT N2 & N1 modules; rename `N5LessonPage.jsx` → `LessonPage.jsx`
- [ ] Signed auto-updates (`tauri-plugin-updater`) and macOS/Linux desktop builds
- [ ] *(Deferred)* Mobile port once desktop revenue and user base justify it

### Phase 8 — Comprehensive Post-Implementation Audit
- [ ] Error handling & resilience audit (Rust IPC, offline/online transitions, DB recovery, AI timeouts, WebView2)
- [ ] Security & monetization loophole audit (entitlement tampering, clock skew, CSP/capabilities, OAuth PKCE, Supabase RLS, webhook verification, AI rate limits)
- [ ] Sync & data integrity edge cases (guest-to-account merge, multi-device conflicts, reset tombstones, timezone/DST streaks)
- [ ] User & accessibility edge cases (rapid clicks, malformed canvas input, missing fonts, keyboard navigation)
