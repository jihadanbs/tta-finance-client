mod db;
mod secure_store;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(db::SQLITE_URL, db::migrations())
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            secure_store::auth_save_refresh_token,
            secure_store::auth_load_refresh_token,
            secure_store::auth_clear_refresh_token,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}