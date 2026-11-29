mod ai;
mod db;
mod grader;

use ai::AiState;
use db::DbState;
use grader::GraderState;
use std::path::PathBuf;
use tauri::{Manager, RunEvent};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Resolve SQLite database path in OS app data directory
            let app_data_dir = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| PathBuf::from("."));
            let db_path = app_data_dir.join("hirakanjee.db");
            let db_state = DbState::open_at(&db_path)?;
            app.manage(db_state);

            // Resolve bundled ONNX model & labels directories (prod resource_dir + dev fallback)
            let mut model_dirs: Vec<PathBuf> = Vec::new();
            if let Ok(res_dir) = app.path().resource_dir() {
                model_dirs.push(res_dir.join("resources").join("models"));
                model_dirs.push(res_dir.join("models"));
                model_dirs.push(res_dir);
            }
            if let Ok(cwd) = std::env::current_dir() {
                model_dirs.push(cwd.join("src-tauri").join("resources").join("models"));
                model_dirs.push(cwd.join("resources").join("models"));
                model_dirs.push(cwd.join("python"));
            }
            app.manage(GraderState::new(model_dirs));

            // Resolve optional local llama-server search directories
            let mut ai_dirs: Vec<PathBuf> = Vec::new();
            if let Ok(res_dir) = app.path().resource_dir() {
                ai_dirs.push(res_dir);
            }
            if let Ok(cwd) = std::env::current_dir() {
                ai_dirs.push(cwd);
            }
            let ai_state = AiState::new(ai_dirs);
            ai_state.local.start_if_available();
            app.manage(ai_state);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Database & SRS commands
            db::db_get_mastery,
            db::db_set_mastery,
            db::db_record_review,
            db::db_get_srs_queue,
            db::db_get_stats,
            db::db_get_streak_history,
            db::db_get_weak_characters,
            db::db_get_settings,
            db::db_save_setting,
            db::db_get_lesson_progress,
            db::db_save_lesson_progress,
            db::db_get_script_mastery,
            db::db_set_char_learned,
            db::db_reset_all_progress,
            // Native ONNX handwriting grader
            grader::ai_grade_image,
            // Hybrid AI tutoring commands
            ai::ai_get_status,
            ai::ai_check_sentence,
            ai::ai_explain_mistake,
            ai::ai_chat,
            ai::ai_generate_lesson_quiz,
        ])
        .build(tauri::generate_context!())
        .expect("error while building Hirakanjee Tauri application");

    app.run(|app_handle, event| {
        if matches!(event, RunEvent::Exit) {
            if let Some(ai_state) = app_handle.try_state::<AiState>() {
                ai_state.local.stop();
            }
        }
    });
}
