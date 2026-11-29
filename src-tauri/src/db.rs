use chrono::{DateTime, Duration, Local, NaiveDate, Utc};
use rusqlite::{params, Connection, OptionalExtension};
use serde::Serialize;
use serde_json::{Map, Value};
use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::Path;
use std::sync::Mutex;
use uuid::Uuid;

// SRS interval definitions in days:
// 0: New, 1: 4h (0.167d), 2: 8h (0.333d), 3: 1d, 4: 3d, 5: 7d, 6: 14d, 7: 30d, 8: 120d (Burned)
const SRS_INTERVALS: [f64; 9] = [0.0, 0.167, 0.333, 1.0, 3.0, 7.0, 14.0, 30.0, 120.0];

const ALLOWED_SCRIPTS: [&str; 3] = ["hiragana", "katakana", "kanji"];
const ALLOWED_SETTING_KEYS: [&str; 10] = [
    "darkMode",
    "appearance",
    "accent",
    "defaultPracticeMode",
    "showNotifications",
    "autoLaunch",
    "showRomaji",
    "unlockAllLessons",
    "progression_exams",
    "mistake_bank",
];

pub struct DbState {
    pub conn: Mutex<Connection>,
}

impl DbState {
    pub fn open_at(path: &Path) -> Result<Self, String> {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create database directory: {e}"))?;
        }
        let conn = Connection::open(path)
            .map_err(|e| format!("Failed to open SQLite database: {e}"))?;
        let state = Self {
            conn: Mutex::new(conn),
        };
        state.initialize()?;
        Ok(state)
    }

    #[cfg(test)]
    pub fn open_in_memory() -> Result<Self, String> {
        let conn = Connection::open_in_memory()
            .map_err(|e| format!("Failed to open in-memory SQLite database: {e}"))?;
        let state = Self {
            conn: Mutex::new(conn),
        };
        state.initialize()?;
        Ok(state)
    }

    pub fn initialize(&self) -> Result<(), String> {
        let mut conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        conn.pragma_update(None, "journal_mode", "WAL")
            .map_err(|e| format!("Failed to set WAL mode: {e}"))?;
        conn.pragma_update(None, "foreign_keys", "ON")
            .map_err(|e| format!("Failed to enable foreign keys: {e}"))?;
        conn.pragma_update(None, "busy_timeout", 5000)
            .map_err(|e| format!("Failed to set busy_timeout: {e}"))?;

        let tx = conn
            .transaction()
            .map_err(|e| format!("Failed to begin DB init transaction: {e}"))?;

        tx.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS Users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT NOT NULL UNIQUE,
              createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS WritingMastery (
              user_id INTEGER NOT NULL,
              hiragana TEXT NOT NULL,
              mastery INTEGER NOT NULL DEFAULT 0,
              FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
              PRIMARY KEY (user_id, hiragana)
            );

            CREATE TABLE IF NOT EXISTS CharacterMastery (
              user_id INTEGER NOT NULL,
              script TEXT NOT NULL,
              char TEXT NOT NULL,
              mastery INTEGER NOT NULL DEFAULT 0,
              srs_stage INTEGER NOT NULL DEFAULT 0,
              interval_days REAL NOT NULL DEFAULT 0,
              ease_factor REAL NOT NULL DEFAULT 2.5,
              next_review_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              last_practiced_at TEXT,
              total_reviews INTEGER NOT NULL DEFAULT 0,
              correct_reviews INTEGER NOT NULL DEFAULT 0,
              updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              deleted_at TEXT,
              FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
              PRIMARY KEY (user_id, script, char)
            );

            CREATE TABLE IF NOT EXISTS PracticeLogs (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER NOT NULL,
              script TEXT NOT NULL,
              char TEXT NOT NULL,
              score REAL NOT NULL,
              is_correct INTEGER NOT NULL,
              created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              client_event_id TEXT UNIQUE,
              FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS UserSettings (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              deleted_at TEXT
            );

            CREATE TABLE IF NOT EXISTS LessonProgress (
              user_id INTEGER NOT NULL,
              lesson_id TEXT NOT NULL,
              completed INTEGER NOT NULL DEFAULT 0,
              quiz_score REAL DEFAULT 0,
              last_studied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              deleted_at TEXT,
              PRIMARY KEY (user_id, lesson_id),
              FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS SyncMetadata (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL
            );
            ",
        )
        .map_err(|e| format!("Failed to create tables: {e}"))?;

        // Ensure sync-ready columns exist when upgrading an older Electron hirakanjee.db
        ensure_column(&tx, "CharacterMastery", "updated_at", "TEXT")?;
        ensure_column(&tx, "CharacterMastery", "deleted_at", "TEXT")?;
        ensure_column(&tx, "PracticeLogs", "client_event_id", "TEXT")?;
        ensure_column(&tx, "UserSettings", "updated_at", "TEXT")?;
        ensure_column(&tx, "UserSettings", "deleted_at", "TEXT")?;
        ensure_column(&tx, "LessonProgress", "updated_at", "TEXT")?;
        ensure_column(&tx, "LessonProgress", "deleted_at", "TEXT")?;

        // Normalize legacy space-separated SQLite datetime strings to UTC ISO-8601
        tx.execute_batch(
            "
            UPDATE CharacterMastery
            SET next_review_at = replace(next_review_at, ' ', 'T') || 'Z'
            WHERE length(next_review_at) = 19 AND substr(next_review_at, 11, 1) = ' ';
            UPDATE CharacterMastery
            SET last_practiced_at = replace(last_practiced_at, ' ', 'T') || 'Z'
            WHERE last_practiced_at IS NOT NULL AND length(last_practiced_at) = 19 AND substr(last_practiced_at, 11, 1) = ' ';
            UPDATE PracticeLogs
            SET created_at = replace(created_at, ' ', 'T') || 'Z'
            WHERE length(created_at) = 19 AND substr(created_at, 11, 1) = ' ';
            UPDATE LessonProgress
            SET last_studied_at = replace(last_studied_at, ' ', 'T') || 'Z'
            WHERE length(last_studied_at) = 19 AND substr(last_studied_at, 11, 1) = ' ';

            CREATE INDEX IF NOT EXISTS idx_char_srs ON CharacterMastery (user_id, next_review_at);
            CREATE INDEX IF NOT EXISTS idx_logs_created ON PracticeLogs (user_id, created_at);
            CREATE INDEX IF NOT EXISTS idx_lesson_prog ON LessonProgress (user_id, lesson_id);
            CREATE UNIQUE INDEX IF NOT EXISTS idx_logs_event_id ON PracticeLogs (client_event_id) WHERE client_event_id IS NOT NULL;
            ",
        )
        .map_err(|e| format!("Failed to run migrations and create indexes: {e}"))?;

        // Default user
        tx.execute(
            "INSERT OR IGNORE INTO Users (id, username) VALUES (1, 'default_user')",
            [],
        )
        .map_err(|e| format!("Failed to seed default user: {e}"))?;

        // Default settings
        let now = now_iso();
        let defaults = [
            ("darkMode", "false"),
            ("appearance", "\"classic\""),
            ("accent", "\"orange\""),
            ("defaultPracticeMode", "\"hiragana\""),
        ];
        for (k, v) in defaults {
            tx.execute(
                "INSERT OR IGNORE INTO UserSettings (key, value, updated_at) VALUES (?1, ?2, ?3)",
                params![k, v, &now],
            )
            .map_err(|e| format!("Failed to seed default setting {k}: {e}"))?;
        }

        // Persistent local device ID for future cloud sync
        let device_id = Uuid::new_v4().to_string();
        tx.execute(
            "INSERT OR IGNORE INTO SyncMetadata (key, value) VALUES ('device_id', ?1)",
            params![device_id],
        )
        .map_err(|e| format!("Failed to seed device_id: {e}"))?;

        tx.commit()
            .map_err(|e| format!("Failed to commit DB init transaction: {e}"))?;
        Ok(())
    }
}

fn ensure_column(
    tx: &rusqlite::Transaction<'_>,
    table: &str,
    col: &str,
    col_type: &str,
) -> Result<(), String> {
    let mut stmt = tx
        .prepare(&format!("PRAGMA table_info({table})"))
        .map_err(|e| format!("PRAGMA table_info failed for {table}: {e}"))?;
    let cols: Vec<String> = stmt
        .query_map([], |row| row.get::<_, String>(1))
        .map_err(|e| format!("Failed reading columns for {table}: {e}"))?
        .filter_map(|r| r.ok())
        .collect();
    if !cols.iter().any(|c| c == col) {
        tx.execute(
            &format!("ALTER TABLE {table} ADD COLUMN {col} {col_type}"),
            [],
        )
        .map_err(|e| format!("Failed adding column {col} to {table}: {e}"))?;
    }
    Ok(())
}

pub fn clamp_score(score: f64) -> f64 {
    if !score.is_finite() {
        return 0.0;
    }
    score.clamp(0.0, 100.0)
}

fn now_iso() -> String {
    Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
}

pub fn normalize_timestamp(ts: &str) -> String {
    let trimmed = ts.trim();
    if trimmed.is_empty() {
        return String::new();
    }
    if trimmed.len() >= 19
        && trimmed.as_bytes().get(10) == Some(&b' ')
        && !trimmed.ends_with('Z')
        && !trimmed[11..].contains('+')
        && !trimmed[11..].contains('-')
    {
        return format!("{}T{}Z", &trimmed[..10], &trimmed[11..]);
    }
    trimmed.to_string()
}

pub fn to_local_date_key_from_str(ts: &str) -> Option<String> {
    let norm = normalize_timestamp(ts);
    if norm.is_empty() {
        return None;
    }
    let dt = DateTime::parse_from_rfc3339(&norm).ok()?;
    let local = dt.with_timezone(&Local);
    Some(local.format("%Y-%m-%d").to_string())
}

fn today_local_date_key() -> String {
    Local::now().format("%Y-%m-%d").to_string()
}

fn assert_non_empty_str<'a>(val: &'a str, label: &str, max_len: usize) -> Result<&'a str, String> {
    let trimmed = val.trim();
    if trimmed.is_empty() || trimmed.chars().count() > max_len {
        return Err(format!("Invalid {label}"));
    }
    Ok(trimmed)
}

fn assert_valid_script(script: Option<&str>, fallback: &str) -> Result<String, String> {
    match script {
        None | Some("") => Ok(fallback.to_string()),
        Some(s) if ALLOWED_SCRIPTS.contains(&s) => Ok(s.to_string()),
        _ => Err("Invalid script: must be hiragana, katakana, or kanji".to_string()),
    }
}

fn parse_limit(limit: Option<i64>, default_val: i64, min_val: i64, max_val: i64) -> i64 {
    limit.unwrap_or(default_val).clamp(min_val, max_val)
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewResult {
    pub char: String,
    pub script: String,
    pub score: f64,
    pub is_correct: i64,
    pub srs_stage: i64,
    pub mastery: i64,
    pub next_review_at: String,
}

#[derive(Debug, Serialize)]
pub struct SrsQueueItem {
    pub script: String,
    pub char: String,
    pub mastery: i64,
    pub srs_stage: i64,
    pub next_review_at: String,
    pub total_reviews: i64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StatsResult {
    pub total_tracked: i64,
    pub apprentice: i64,
    pub guru: i64,
    pub master: i64,
    pub burned: i64,
    pub total_reviews: i64,
    pub accuracy: i64,
    pub avg_mastery: i64,
    pub due_reviews: i64,
    pub current_streak: i64,
}

#[derive(Debug, Serialize)]
pub struct StreakHistoryItem {
    pub date: String,
    pub count: i64,
    pub avg_score: f64,
}

#[derive(Debug, Serialize)]
pub struct WeakCharItem {
    pub script: String,
    pub char: String,
    pub mastery: i64,
    pub srs_stage: i64,
    pub total_reviews: i64,
    pub accuracy: f64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LessonProgressEntry {
    pub completed: bool,
    pub quiz_score: f64,
    pub last_studied_at: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScriptMasteryEntry {
    pub mastery: i64,
    pub srs_stage: i64,
    pub total_reviews: i64,
    pub correct_reviews: i64,
    pub last_practiced_at: Option<String>,
}

// ============================================================================
// Core Database Operations (shared by Tauri commands & unit tests)
// ============================================================================

pub fn get_mastery(conn: &Connection, user_id: i64, hiragana: &str) -> Result<i64, String> {
    let safe_char = assert_non_empty_str(hiragana, "character", 16)?;
    let res: Option<i64> = conn
        .query_row(
            "SELECT mastery FROM WritingMastery WHERE user_id = ?1 AND hiragana = ?2",
            params![user_id, safe_char],
            |row| row.get(0),
        )
        .optional()
        .map_err(|e| format!("DB error in get_mastery: {e}"))?;
    Ok(res.unwrap_or(0))
}

pub fn set_mastery(conn: &Connection, user_id: i64, hiragana: &str, mastery: f64) -> Result<(), String> {
    let safe_char = assert_non_empty_str(hiragana, "character", 16)?;
    let safe_mastery = clamp_score(mastery).round() as i64;
    conn.execute(
        "INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?1, ?2, ?3)
         ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery",
        params![user_id, safe_char, safe_mastery],
    )
    .map_err(|e| format!("DB error in set_mastery: {e}"))?;
    Ok(())
}

pub fn record_review(
    conn: &mut Connection,
    user_id: i64,
    script: Option<&str>,
    ch: &str,
    score: f64,
) -> Result<ReviewResult, String> {
    let safe_script = assert_valid_script(script, "hiragana")?;
    let safe_char = assert_non_empty_str(ch, "character", 16)?;
    let safe_score = clamp_score(score);
    let is_correct: i64 = if safe_score >= 70.0 { 1 } else { 0 };
    let now_dt = Utc::now();
    let now_str = now_dt.to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let event_id = Uuid::new_v4().to_string();

    let tx = conn
        .transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)
        .map_err(|e| format!("DB transaction error: {e}"))?;

    struct ExistingRow {
        mastery: i64,
        srs_stage: i64,
        interval_days: f64,
        next_review_at: String,
        total_reviews: i64,
        correct_reviews: i64,
    }

    let current: Option<ExistingRow> = tx
        .query_row(
            "SELECT mastery, srs_stage, interval_days, next_review_at, total_reviews, correct_reviews
             FROM CharacterMastery
             WHERE user_id = ?1 AND script = ?2 AND char = ?3 AND deleted_at IS NULL",
            params![user_id, &safe_script, safe_char],
            |row| {
                Ok(ExistingRow {
                    mastery: row.get(0)?,
                    srs_stage: row.get(1)?,
                    interval_days: row.get(2)?,
                    next_review_at: row.get(3)?,
                    total_reviews: row.get(4)?,
                    correct_reviews: row.get(5)?,
                })
            },
        )
        .optional()
        .map_err(|e| format!("DB error fetching mastery: {e}"))?;

    let mut new_stage: i64 = if is_correct == 1 { 1 } else { 0 };
    let mut new_mastery: i64 = safe_score.round() as i64;
    let mut total_reviews: i64 = 1;
    let mut correct_reviews: i64 = is_correct;
    let mut interval_days: f64 = SRS_INTERVALS[new_stage as usize];
    let mut next_review_date = (now_dt + Duration::milliseconds((interval_days * 86_400_000.0) as i64))
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);

    if let Some(curr) = current {
        total_reviews = curr.total_reviews + 1;
        correct_reviews = curr.correct_reviews + is_correct;

        let norm_next = normalize_timestamp(&curr.next_review_at);
        let parsed_next = DateTime::parse_from_rfc3339(&norm_next)
            .ok()
            .map(|d| d.with_timezone(&Utc));
        let is_due = match parsed_next {
            Some(dt) => dt <= now_dt,
            None => true,
        };

        if is_correct == 1 {
            if is_due {
                new_stage = (curr.srs_stage + 1).min(8);
                interval_days = SRS_INTERVALS[new_stage as usize];
                next_review_date = (now_dt + Duration::milliseconds((interval_days * 86_400_000.0) as i64))
                    .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
            } else {
                // Early extra practice before scheduled review due time does not fast-forward SRS stage
                new_stage = if curr.srs_stage > 0 { curr.srs_stage } else { 1 };
                interval_days = if curr.interval_days > 0.0 {
                    curr.interval_days
                } else {
                    SRS_INTERVALS[new_stage as usize]
                };
                next_review_date = if !norm_next.is_empty() {
                    norm_next
                } else {
                    now_str.clone()
                };
            }
            let weighted = (safe_score * 0.4 + (new_stage as f64 / 8.0) * 60.0).round() as i64;
            new_mastery = curr.mastery.max(weighted).min(100);
        } else {
            let base_stage = if curr.srs_stage > 0 { curr.srs_stage } else { 1 };
            new_stage = (base_stage - 2).max(0);
            new_mastery = (curr.mastery - 12).max(0);
            interval_days = SRS_INTERVALS[new_stage as usize];
            next_review_date = (now_dt + Duration::milliseconds((interval_days * 86_400_000.0) as i64))
                .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
        }
    }

    tx.execute(
        "INSERT INTO CharacterMastery (
           user_id, script, char, mastery, srs_stage, interval_days, ease_factor,
           next_review_at, last_practiced_at, total_reviews, correct_reviews, updated_at, deleted_at
         ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 2.5, ?7, ?8, ?9, ?10, ?8, NULL)
         ON CONFLICT(user_id, script, char) DO UPDATE SET
           mastery = excluded.mastery,
           srs_stage = excluded.srs_stage,
           interval_days = excluded.interval_days,
           next_review_at = excluded.next_review_at,
           last_practiced_at = excluded.last_practiced_at,
           total_reviews = excluded.total_reviews,
           correct_reviews = excluded.correct_reviews,
           updated_at = excluded.updated_at,
           deleted_at = NULL",
        params![
            user_id,
            &safe_script,
            safe_char,
            new_mastery,
            new_stage,
            interval_days,
            &next_review_date,
            &now_str,
            total_reviews,
            correct_reviews
        ],
    )
    .map_err(|e| format!("DB error upserting CharacterMastery: {e}"))?;

    tx.execute(
        "INSERT INTO PracticeLogs (user_id, script, char, score, is_correct, created_at, client_event_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![
            user_id,
            &safe_script,
            safe_char,
            safe_score,
            is_correct,
            &now_str,
            &event_id
        ],
    )
    .map_err(|e| format!("DB error inserting PracticeLogs: {e}"))?;

    if safe_script == "hiragana" {
        tx.execute(
            "INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?1, ?2, ?3)
             ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery",
            params![user_id, safe_char, new_mastery],
        )
        .map_err(|e| format!("DB error updating WritingMastery: {e}"))?;
    }

    tx.commit()
        .map_err(|e| format!("DB commit error in record_review: {e}"))?;

    Ok(ReviewResult {
        char: safe_char.to_string(),
        script: safe_script,
        score: safe_score,
        is_correct,
        srs_stage: new_stage,
        mastery: new_mastery,
        next_review_at: next_review_date,
    })
}

pub fn get_srs_queue(conn: &Connection, user_id: i64, limit: Option<i64>) -> Result<Vec<SrsQueueItem>, String> {
    let safe_limit = parse_limit(limit, 20, 1, 100);
    let now_str = now_iso();
    let mut stmt = conn
        .prepare(
            "SELECT script, char, mastery, srs_stage, next_review_at, total_reviews
             FROM CharacterMastery
             WHERE user_id = ?1 AND deleted_at IS NULL AND next_review_at <= ?2
             ORDER BY next_review_at ASC
             LIMIT ?3",
        )
        .map_err(|e| format!("DB error in get_srs_queue: {e}"))?;

    let rows = stmt
        .query_map(params![user_id, now_str, safe_limit], |row| {
            Ok(SrsQueueItem {
                script: row.get(0)?,
                char: row.get(1)?,
                mastery: row.get(2)?,
                srs_stage: row.get(3)?,
                next_review_at: row.get(4)?,
                total_reviews: row.get(5)?,
            })
        })
        .map_err(|e| format!("DB query error in get_srs_queue: {e}"))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| format!("DB row error in get_srs_queue: {e}"))?;

    Ok(rows)
}

pub fn get_stats(conn: &Connection, user_id: i64) -> Result<StatsResult, String> {
    let (
        total_tracked,
        apprentice,
        guru,
        master,
        burned,
        total_reviews_all,
        correct_reviews_all,
        avg_mastery,
    ): (i64, i64, i64, i64, i64, i64, i64, f64) = conn
        .query_row(
            "SELECT
               COUNT(*),
               COALESCE(SUM(CASE WHEN srs_stage BETWEEN 1 AND 3 THEN 1 ELSE 0 END), 0),
               COALESCE(SUM(CASE WHEN srs_stage BETWEEN 4 AND 5 THEN 1 ELSE 0 END), 0),
               COALESCE(SUM(CASE WHEN srs_stage BETWEEN 6 AND 7 THEN 1 ELSE 0 END), 0),
               COALESCE(SUM(CASE WHEN srs_stage >= 8 THEN 1 ELSE 0 END), 0),
               COALESCE(SUM(total_reviews), 0),
               COALESCE(SUM(correct_reviews), 0),
               COALESCE(AVG(mastery), 0.0)
             FROM CharacterMastery
             WHERE user_id = ?1 AND deleted_at IS NULL",
            params![user_id],
            |row| {
                Ok((
                    row.get(0)?,
                    row.get(1)?,
                    row.get(2)?,
                    row.get(3)?,
                    row.get(4)?,
                    row.get(5)?,
                    row.get(6)?,
                    row.get(7)?,
                ))
            },
        )
        .map_err(|e| format!("DB error in get_stats summary: {e}"))?;

    let now_str = now_iso();
    let due_reviews: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM CharacterMastery WHERE user_id = ?1 AND deleted_at IS NULL AND next_review_at <= ?2",
            params![user_id, now_str],
            |row| row.get(0),
        )
        .map_err(|e| format!("DB error in get_stats due: {e}"))?;

    // Compute streak in user's local calendar timezone from PracticeLogs
    let today_key = today_local_date_key();
    let mut stmt = conn
        .prepare("SELECT created_at FROM PracticeLogs WHERE user_id = ?1 ORDER BY created_at DESC")
        .map_err(|e| format!("DB error in get_stats streak: {e}"))?;

    let mut local_date_set: HashSet<String> = HashSet::new();
    let log_rows = stmt
        .query_map(params![user_id], |row| row.get::<_, String>(0))
        .map_err(|e| format!("DB query error in streak: {e}"))?;

    for row in log_rows.flatten() {
        if let Some(key) = to_local_date_key_from_str(&row) {
            if key <= today_key {
                local_date_set.insert(key);
            }
        }
    }

    let mut dates: Vec<String> = local_date_set.into_iter().collect();
    dates.sort_by(|a, b| b.cmp(a));

    let mut streak: i64 = 0;
    if let Some(latest) = dates.first() {
        let today_naive = Local::now().date_naive();
        let yesterday_naive = today_naive - Duration::days(1);
        let today_str = today_naive.format("%Y-%m-%d").to_string();
        let yesterday_str = yesterday_naive.format("%Y-%m-%d").to_string();

        let anchor = if latest == &today_str {
            Some(today_naive)
        } else if latest == &yesterday_str {
            Some(yesterday_naive)
        } else {
            None
        };

        if let Some(mut cursor) = anchor {
            for d in &dates {
                if let Ok(parsed_d) = NaiveDate::parse_from_str(d, "%Y-%m-%d") {
                    if parsed_d == cursor {
                        streak += 1;
                        cursor -= Duration::days(1);
                    } else {
                        break;
                    }
                }
            }
        }
    }

    let accuracy = if total_reviews_all > 0 {
        ((correct_reviews_all as f64 / total_reviews_all as f64) * 100.0).round() as i64
    } else {
        0
    };

    Ok(StatsResult {
        total_tracked,
        apprentice,
        guru,
        master,
        burned,
        total_reviews: total_reviews_all,
        accuracy,
        avg_mastery: avg_mastery.round() as i64,
        due_reviews,
        current_streak: streak,
    })
}

pub fn get_streak_history(conn: &Connection, user_id: i64) -> Result<Vec<StreakHistoryItem>, String> {
    let cutoff_iso = (Utc::now() - Duration::days(180))
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let today_key = today_local_date_key();

    let mut stmt = conn
        .prepare(
            "SELECT created_at, score
             FROM PracticeLogs
             WHERE user_id = ?1 AND created_at >= ?2
             ORDER BY created_at ASC",
        )
        .map_err(|e| format!("DB error in get_streak_history: {e}"))?;

    let mut grouped: BTreeMap<String, (i64, f64)> = BTreeMap::new();
    let rows = stmt
        .query_map(params![user_id, cutoff_iso], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, f64>(1)?))
        })
        .map_err(|e| format!("DB query error in get_streak_history: {e}"))?;

    for row in rows.flatten() {
        if let Some(date_key) = to_local_date_key_from_str(&row.0) {
            if date_key <= today_key {
                let entry = grouped.entry(date_key).or_insert((0, 0.0));
                entry.0 += 1;
                entry.1 += if row.1.is_finite() { row.1 } else { 0.0 };
            }
        }
    }

    Ok(grouped
        .into_iter()
        .map(|(date, (count, total_score))| StreakHistoryItem {
            date,
            count,
            avg_score: if count > 0 {
                total_score / count as f64
            } else {
                0.0
            },
        })
        .collect())
}

pub fn get_weak_characters(
    conn: &Connection,
    user_id: i64,
    limit: Option<i64>,
) -> Result<Vec<WeakCharItem>, String> {
    let safe_limit = parse_limit(limit, 8, 1, 50);
    let mut stmt = conn
        .prepare(
            "SELECT script, char, mastery, srs_stage, total_reviews,
                    ROUND(CAST(correct_reviews AS REAL) / total_reviews * 100, 1) as accuracy
             FROM CharacterMastery
             WHERE user_id = ?1 AND deleted_at IS NULL AND total_reviews > 0
               AND (mastery < 70 OR (correct_reviews * 1.0 / total_reviews) < 0.7)
             ORDER BY mastery ASC, accuracy ASC
             LIMIT ?2",
        )
        .map_err(|e| format!("DB error in get_weak_characters: {e}"))?;

    let rows = stmt
        .query_map(params![user_id, safe_limit], |row| {
            Ok(WeakCharItem {
                script: row.get(0)?,
                char: row.get(1)?,
                mastery: row.get(2)?,
                srs_stage: row.get(3)?,
                total_reviews: row.get(4)?,
                accuracy: row.get(5)?,
            })
        })
        .map_err(|e| format!("DB query error in get_weak_characters: {e}"))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| format!("DB row error in get_weak_characters: {e}"))?;

    Ok(rows)
}

pub fn get_settings(conn: &Connection) -> Result<Map<String, Value>, String> {
    let mut stmt = conn
        .prepare("SELECT key, value FROM UserSettings WHERE deleted_at IS NULL")
        .map_err(|e| format!("DB error in get_settings: {e}"))?;

    let mut map = Map::new();
    let rows = stmt
        .query_map([], |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?)))
        .map_err(|e| format!("DB query error in get_settings: {e}"))?;

    for row in rows.flatten() {
        let parsed = serde_json::from_str::<Value>(&row.1).unwrap_or(Value::String(row.1));
        map.insert(row.0, parsed);
    }
    Ok(map)
}

pub fn save_setting(conn: &Connection, key: &str, value: &Value) -> Result<(), String> {
    if !ALLOWED_SETTING_KEYS.contains(&key) {
        return Err("Invalid or disallowed setting key".to_string());
    }
    let val_str =
        serde_json::to_string(value).map_err(|e| format!("Failed serializing setting: {e}"))?;
    if val_str.len() > 512 * 1024 {
        return Err("Setting value exceeds maximum allowed size".to_string());
    }
    let now_str = now_iso();
    conn.execute(
        "INSERT INTO UserSettings (key, value, updated_at, deleted_at) VALUES (?1, ?2, ?3, NULL)
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = excluded.updated_at,
           deleted_at = NULL",
        params![key, val_str, now_str],
    )
    .map_err(|e| format!("DB error in save_setting: {e}"))?;
    Ok(())
}

pub fn get_lesson_progress(
    conn: &Connection,
    user_id: i64,
) -> Result<HashMap<String, LessonProgressEntry>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT lesson_id, completed, quiz_score, last_studied_at
             FROM LessonProgress
             WHERE user_id = ?1 AND deleted_at IS NULL",
        )
        .map_err(|e| format!("DB error in get_lesson_progress: {e}"))?;

    let mut map = HashMap::new();
    let rows = stmt
        .query_map(params![user_id], |row| {
            Ok((
                row.get::<_, String>(0)?,
                LessonProgressEntry {
                    completed: row.get::<_, i64>(1)? != 0,
                    quiz_score: row.get::<_, f64>(2)?,
                    last_studied_at: row.get::<_, String>(3)?,
                },
            ))
        })
        .map_err(|e| format!("DB query error in get_lesson_progress: {e}"))?;

    for row in rows.flatten() {
        map.insert(row.0, row.1);
    }
    Ok(map)
}

pub fn save_lesson_progress(
    conn: &Connection,
    user_id: i64,
    lesson_id: &str,
    completed: bool,
    quiz_score: f64,
) -> Result<HashMap<String, LessonProgressEntry>, String> {
    let safe_id = assert_non_empty_str(lesson_id, "lessonId", 120)?;
    let safe_score = clamp_score(quiz_score);
    let now_str = now_iso();

    conn.execute(
        "INSERT INTO LessonProgress (user_id, lesson_id, completed, quiz_score, last_studied_at, updated_at, deleted_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?5, NULL)
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET
           completed = MAX(completed, excluded.completed),
           quiz_score = MAX(quiz_score, excluded.quiz_score),
           last_studied_at = excluded.last_studied_at,
           updated_at = excluded.updated_at,
           deleted_at = NULL",
        params![user_id, safe_id, if completed { 1 } else { 0 }, safe_score, &now_str],
    )
    .map_err(|e| format!("DB error in save_lesson_progress: {e}"))?;

    get_lesson_progress(conn, user_id)
}

pub fn get_script_mastery(
    conn: &Connection,
    user_id: i64,
    script: Option<&str>,
) -> Result<HashMap<String, ScriptMasteryEntry>, String> {
    let safe_script = assert_valid_script(script, "kanji")?;
    let mut stmt = conn
        .prepare(
            "SELECT char, mastery, srs_stage, total_reviews, correct_reviews, last_practiced_at
             FROM CharacterMastery
             WHERE user_id = ?1 AND script = ?2 AND deleted_at IS NULL",
        )
        .map_err(|e| format!("DB error in get_script_mastery: {e}"))?;

    let mut map = HashMap::new();
    let rows = stmt
        .query_map(params![user_id, &safe_script], |row| {
            Ok((
                row.get::<_, String>(0)?,
                ScriptMasteryEntry {
                    mastery: row.get(1)?,
                    srs_stage: row.get(2)?,
                    total_reviews: row.get(3)?,
                    correct_reviews: row.get(4)?,
                    last_practiced_at: row.get(5)?,
                },
            ))
        })
        .map_err(|e| format!("DB query error in get_script_mastery: {e}"))?;

    for row in rows.flatten() {
        map.insert(row.0, row.1);
    }

    if safe_script == "hiragana" {
        if let Ok(mut wm_stmt) =
            conn.prepare("SELECT hiragana, mastery FROM WritingMastery WHERE user_id = ?1")
        {
            if let Ok(wm_rows) = wm_stmt.query_map(params![user_id], |row| {
                Ok((row.get::<_, String>(0)?, row.get::<_, i64>(1)?))
            }) {
                for (ch, mastery) in wm_rows.flatten() {
                    map.entry(ch).or_insert(ScriptMasteryEntry {
                        mastery,
                        srs_stage: if mastery >= 70 { 2 } else { 1 },
                        total_reviews: 1,
                        correct_reviews: if mastery >= 70 { 1 } else { 0 },
                        last_practiced_at: None,
                    });
                }
            }
        }
    }

    Ok(map)
}

pub fn set_char_learned(
    conn: &mut Connection,
    user_id: i64,
    script: Option<&str>,
    ch: &str,
    is_learned: bool,
) -> Result<HashMap<String, ScriptMasteryEntry>, String> {
    let safe_script = assert_valid_script(script, "hiragana")?;
    let safe_char = assert_non_empty_str(ch, "character", 16)?;
    let now_dt = Utc::now();
    let now_str = now_dt.to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let stage_one_interval = SRS_INTERVALS[1];
    let future_review = (now_dt + Duration::milliseconds((stage_one_interval * 86_400_000.0) as i64))
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);

    let tx = conn
        .transaction()
        .map_err(|e| format!("DB transaction error in set_char_learned: {e}"))?;

    if is_learned {
        tx.execute(
            "INSERT INTO CharacterMastery (
               user_id, script, char, mastery, srs_stage, interval_days, ease_factor,
               next_review_at, last_practiced_at, total_reviews, correct_reviews, updated_at, deleted_at
             ) VALUES (?1, ?2, ?3, 100, 1, ?4, 2.5, ?5, ?6, 0, 0, ?6, NULL)
             ON CONFLICT(user_id, script, char) DO UPDATE SET
               mastery = MAX(mastery, 100),
               srs_stage = MAX(srs_stage, 1),
               interval_days = CASE WHEN srs_stage < 1 THEN excluded.interval_days ELSE interval_days END,
               next_review_at = CASE WHEN next_review_at <= excluded.last_practiced_at THEN excluded.next_review_at ELSE next_review_at END,
               last_practiced_at = excluded.last_practiced_at,
               updated_at = excluded.updated_at,
               deleted_at = NULL",
            params![user_id, &safe_script, safe_char, stage_one_interval, &future_review, &now_str],
        )
        .map_err(|e| format!("DB error in set_char_learned upsert: {e}"))?;

        if safe_script == "hiragana" {
            tx.execute(
                "INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?1, ?2, 100)
                 ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = MAX(mastery, 100)",
                params![user_id, safe_char],
            )
            .map_err(|e| format!("DB error in WritingMastery set_char_learned: {e}"))?;
        }
    } else {
        tx.execute(
            "DELETE FROM CharacterMastery WHERE user_id = ?1 AND script = ?2 AND char = ?3",
            params![user_id, &safe_script, safe_char],
        )
        .map_err(|e| format!("DB error deleting CharacterMastery: {e}"))?;
        if safe_script == "hiragana" {
            tx.execute(
                "DELETE FROM WritingMastery WHERE user_id = ?1 AND hiragana = ?2",
                params![user_id, safe_char],
            )
            .map_err(|e| format!("DB error deleting WritingMastery: {e}"))?;
        }
    }

    tx.commit()
        .map_err(|e| format!("DB commit error in set_char_learned: {e}"))?;

    get_script_mastery(conn, user_id, Some(&safe_script))
}

pub fn reset_all_progress(conn: &mut Connection, user_id: i64) -> Result<Value, String> {
    let tx = conn
        .transaction()
        .map_err(|e| format!("DB transaction error in reset_all_progress: {e}"))?;

    tx.execute("DELETE FROM CharacterMastery WHERE user_id = ?1", params![user_id])
        .map_err(|e| format!("Failed clearing CharacterMastery: {e}"))?;
    let _ = tx.execute("DELETE FROM WritingMastery WHERE user_id = ?1", params![user_id]);
    tx.execute("DELETE FROM PracticeLogs WHERE user_id = ?1", params![user_id])
        .map_err(|e| format!("Failed clearing PracticeLogs: {e}"))?;
    tx.execute("DELETE FROM LessonProgress WHERE user_id = ?1", params![user_id])
        .map_err(|e| format!("Failed clearing LessonProgress: {e}"))?;
    tx.execute(
        "DELETE FROM UserSettings WHERE key IN ('progression_exams', 'mistake_bank')",
        [],
    )
    .map_err(|e| format!("Failed clearing progress settings: {e}"))?;

    tx.commit()
        .map_err(|e| format!("DB commit error in reset_all_progress: {e}"))?;

    Ok(serde_json::json!({ "success": true }))
}

// ============================================================================
// Tauri IPC Commands
// ============================================================================

#[tauri::command]
pub fn db_get_mastery(state: tauri::State<'_, DbState>, hiragana: String) -> Result<i64, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_mastery(&conn, 1, &hiragana)
}

#[tauri::command]
pub fn db_set_mastery(
    state: tauri::State<'_, DbState>,
    hiragana: String,
    mastery: f64,
) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    set_mastery(&conn, 1, &hiragana, mastery)
}

#[tauri::command]
pub fn db_record_review(
    state: tauri::State<'_, DbState>,
    script: Option<String>,
    char: String,
    score: f64,
) -> Result<ReviewResult, String> {
    let mut conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    record_review(&mut conn, 1, script.as_deref(), &char, score)
}

#[tauri::command]
pub fn db_get_srs_queue(
    state: tauri::State<'_, DbState>,
    limit: Option<i64>,
) -> Result<Vec<SrsQueueItem>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_srs_queue(&conn, 1, limit)
}

#[tauri::command]
pub fn db_get_stats(state: tauri::State<'_, DbState>) -> Result<StatsResult, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_stats(&conn, 1)
}

#[tauri::command]
pub fn db_get_streak_history(
    state: tauri::State<'_, DbState>,
) -> Result<Vec<StreakHistoryItem>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_streak_history(&conn, 1)
}

#[tauri::command]
pub fn db_get_weak_characters(
    state: tauri::State<'_, DbState>,
    limit: Option<i64>,
) -> Result<Vec<WeakCharItem>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_weak_characters(&conn, 1, limit)
}

#[tauri::command]
pub fn db_get_settings(state: tauri::State<'_, DbState>) -> Result<Map<String, Value>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_settings(&conn)
}

#[tauri::command]
pub fn db_save_setting(
    state: tauri::State<'_, DbState>,
    key: String,
    value: Value,
) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    save_setting(&conn, &key, &value)
}

#[tauri::command]
pub fn db_get_lesson_progress(
    state: tauri::State<'_, DbState>,
) -> Result<HashMap<String, LessonProgressEntry>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_lesson_progress(&conn, 1)
}

#[tauri::command]
#[allow(non_snake_case)]
pub fn db_save_lesson_progress(
    state: tauri::State<'_, DbState>,
    lessonId: String,
    completed: bool,
    quizScore: f64,
) -> Result<HashMap<String, LessonProgressEntry>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    save_lesson_progress(&conn, 1, &lessonId, completed, quizScore)
}

#[tauri::command]
pub fn db_get_script_mastery(
    state: tauri::State<'_, DbState>,
    script: Option<String>,
) -> Result<HashMap<String, ScriptMasteryEntry>, String> {
    let conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    get_script_mastery(&conn, 1, script.as_deref())
}

#[tauri::command]
#[allow(non_snake_case)]
pub fn db_set_char_learned(
    state: tauri::State<'_, DbState>,
    script: Option<String>,
    char: String,
    isLearned: bool,
) -> Result<HashMap<String, ScriptMasteryEntry>, String> {
    let mut conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    set_char_learned(&mut conn, 1, script.as_deref(), &char, isLearned)
}

#[tauri::command]
pub fn db_reset_all_progress(state: tauri::State<'_, DbState>) -> Result<Value, String> {
    let mut conn = state.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
    reset_all_progress(&mut conn, 1)
}

// ============================================================================
// Unit Tests (Ported from tests/database.test.js + sync metadata checks)
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clamp_score_normalizes_bounds_and_non_finite() {
        assert_eq!(clamp_score(120.0), 100.0);
        assert_eq!(clamp_score(-5.0), 0.0);
        assert_eq!(clamp_score(f64::NAN), 0.0);
        assert_eq!(clamp_score(f64::INFINITY), 0.0);
        assert_eq!(clamp_score(84.5), 84.5);
    }

    #[test]
    fn record_review_enforces_srs_stage_gate_and_drops_on_failure() {
        let state = DbState::open_in_memory().unwrap();
        let mut conn = state.conn.lock().unwrap();
        reset_all_progress(&mut conn, 1).unwrap();

        let first = record_review(&mut conn, 1, Some("hiragana"), "あ", 92.0).unwrap();
        assert_eq!(first.srs_stage, 1);

        let (stage, total, correct): (i64, i64, i64) = conn
            .query_row(
                "SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .unwrap();
        assert_eq!((stage, total, correct), (1, 1, 1));

        // Early practice before next_review_at should not inflate srs_stage
        let early = record_review(&mut conn, 1, Some("hiragana"), "あ", 95.0).unwrap();
        assert_eq!(early.srs_stage, 1);

        let (stage, total, correct): (i64, i64, i64) = conn
            .query_row(
                "SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .unwrap();
        assert_eq!((stage, total, correct), (1, 2, 2));

        // Failing attempt lowers/resets stage
        let failed = record_review(&mut conn, 1, Some("hiragana"), "あ", 40.0).unwrap();
        assert_eq!(failed.srs_stage, 0);

        let (stage, total, correct): (i64, i64, i64) = conn
            .query_row(
                "SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .unwrap();
        assert_eq!((stage, total, correct), (0, 3, 2));

        // Verify PracticeLogs got unique client_event_id UUIDs for cloud sync
        let uuid_count: i64 = conn
            .query_row(
                "SELECT COUNT(DISTINCT client_event_id) FROM PracticeLogs WHERE user_id = 1",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(uuid_count, 3);
    }

    #[test]
    fn set_char_learned_toggles_mastery_without_writing_logs() {
        let state = DbState::open_in_memory().unwrap();
        let mut conn = state.conn.lock().unwrap();
        reset_all_progress(&mut conn, 1).unwrap();

        let mastery = set_char_learned(&mut conn, 1, Some("hiragana"), "か", true).unwrap();
        assert_eq!(mastery["か"].mastery, 100);
        assert!(mastery["か"].srs_stage >= 1);

        let logs_count: i64 = conn
            .query_row(
                "SELECT COUNT(*) FROM PracticeLogs WHERE user_id = 1 AND char = 'か'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(logs_count, 0);

        let cleared = set_char_learned(&mut conn, 1, Some("hiragana"), "か", false).unwrap();
        assert!(!cleared.contains_key("か"));
    }

    #[test]
    fn streak_history_ignores_future_logs_and_reset_preserves_settings() {
        let state = DbState::open_in_memory().unwrap();
        let mut conn = state.conn.lock().unwrap();
        reset_all_progress(&mut conn, 1).unwrap();
        save_setting(&conn, "accent", &Value::String("green".to_string())).unwrap();

        let today = Utc::now();
        let yesterday = today - Duration::days(1);
        let tomorrow = today + Duration::days(2);

        for (ch, score, dt) in [
            ("さ", 90.0, today),
            ("し", 85.0, yesterday),
            ("す", 95.0, tomorrow),
        ] {
            conn.execute(
                "INSERT INTO PracticeLogs (user_id, script, char, score, is_correct, created_at, client_event_id)
                 VALUES (1, 'hiragana', ?1, ?2, 1, ?3, ?4)",
                params![
                    ch,
                    score,
                    dt.to_rfc3339_opts(chrono::SecondsFormat::Millis, true),
                    Uuid::new_v4().to_string()
                ],
            )
            .unwrap();
        }

        let history = get_streak_history(&conn, 1).unwrap();
        let dates: HashSet<String> = history.iter().map(|h| h.date.clone()).collect();
        assert!(dates.contains(&to_local_date_key_from_str(&today.to_rfc3339()).unwrap()));
        assert!(dates.contains(&to_local_date_key_from_str(&yesterday.to_rfc3339()).unwrap()));
        assert_eq!(dates.len(), 2);

        let stats = get_stats(&conn, 1).unwrap();
        assert_eq!(stats.current_streak, 2);

        reset_all_progress(&mut conn, 1).unwrap();
        assert_eq!(get_streak_history(&conn, 1).unwrap().len(), 0);
        assert_eq!(get_stats(&conn, 1).unwrap().current_streak, 0);
        assert_eq!(
            get_settings(&conn).unwrap().get("accent").and_then(|v| v.as_str()),
            Some("green")
        );
    }
}
