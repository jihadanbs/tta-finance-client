use tauri::AppHandle;

#[cfg(not(any(target_os = "android", target_os = "ios")))]
mod platform {
    use keyring::Entry;
    use tauri::AppHandle;

    const SERVICE_NAME: &str = "id.tta.finance.client";
    const REFRESH_TOKEN_ACCOUNT: &str = "refresh_token";

    fn entry() -> Result<Entry, String> {
        Entry::new(SERVICE_NAME, REFRESH_TOKEN_ACCOUNT).map_err(|e| e.to_string())
    }

    pub fn save(_app: &AppHandle, token: &str) -> Result<(), String> {
        entry()?.set_password(token).map_err(|e| e.to_string())
    }

    pub fn load(_app: &AppHandle) -> Result<Option<String>, String> {
        match entry()?.get_password() {
            Ok(token) if !token.trim().is_empty() => Ok(Some(token)),
            Ok(_) => Ok(None),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(err) => Err(err.to_string()),
        }
    }

    pub fn clear(_app: &AppHandle) -> Result<(), String> {
        match entry()?.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(err) => Err(err.to_string()),
        }
    }
}

#[cfg(any(target_os = "android", target_os = "ios"))]
mod platform {
    use std::{fs, path::PathBuf};
    use tauri::{AppHandle, Manager};

    const TOKEN_FILENAME: &str = ".session_refresh";

    fn token_path(app: &AppHandle) -> Result<PathBuf, String> {
        let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
        fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        Ok(dir.join(TOKEN_FILENAME))
    }

    pub fn save(app: &AppHandle, token: &str) -> Result<(), String> {
        let path = token_path(app)?;
        fs::write(path, token).map_err(|e| e.to_string())
    }

    pub fn load(app: &AppHandle) -> Result<Option<String>, String> {
        let path = token_path(app)?;
        if !path.exists() {
            return Ok(None);
        }
        let raw = fs::read_to_string(path).map_err(|e| e.to_string())?;
        let trimmed = raw.trim().to_owned();
        if trimmed.is_empty() {
            Ok(None)
        } else {
            Ok(Some(trimmed))
        }
    }

    pub fn clear(app: &AppHandle) -> Result<(), String> {
        let path = token_path(app)?;
        if path.exists() {
            fs::remove_file(path).map_err(|e| e.to_string())?;
        }
        Ok(())
    }
}

#[tauri::command]
pub fn auth_save_refresh_token(app: AppHandle, token: String) -> Result<(), String> {
    if token.trim().is_empty() {
        return Err("refresh token must not be empty".to_owned());
    }
    platform::save(&app, token.trim())
}

#[tauri::command]
pub fn auth_load_refresh_token(app: AppHandle) -> Result<Option<String>, String> {
    platform::load(&app)
}

#[tauri::command]
pub fn auth_clear_refresh_token(app: AppHandle) -> Result<(), String> {
    platform::clear(&app)
}