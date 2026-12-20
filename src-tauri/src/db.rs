use tauri_plugin_sql::{Migration, MigrationKind};

pub const SQLITE_URL: &str = "sqlite:tta_finance.db";

pub fn migrations() -> Vec<Migration> {
    vec![Migration {
        version: 1,
        description: "create_offline_outbox_and_cache",
        sql: r#"
            CREATE TABLE IF NOT EXISTS offline_outbox (
                id TEXT PRIMARY KEY,
                client_tx_id TEXT UNIQUE,
                operation TEXT NOT NULL,
                endpoint TEXT NOT NULL,
                method TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                attachment_path TEXT,
                status TEXT NOT NULL DEFAULT 'queued',
                retry_count INTEGER NOT NULL DEFAULT 0,
                last_error TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_offline_outbox_status_created
                ON offline_outbox(status, created_at);

            CREATE TABLE IF NOT EXISTS kv_cache (
                cache_key TEXT PRIMARY KEY,
                value_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
        "#,
        kind: MigrationKind::Up,
    }]
}