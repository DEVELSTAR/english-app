import pool from './db.js';

/**
 * Idempotently verifies and applies database schema migrations for Revision Tracking.
 */
export async function ensureRevisionSchema() {
  try {
    const [cols] = await pool.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lessons'`
    );
    const existing = new Set(cols.map((c) => c.COLUMN_NAME));

    if (!existing.has('requires_revision')) {
      await pool.query('ALTER TABLE lessons ADD COLUMN requires_revision TINYINT(1) NOT NULL DEFAULT 1');
      console.log('[DB Migration] Added requires_revision to lessons.');
    }
    if (!existing.has('revision_count')) {
      await pool.query('ALTER TABLE lessons ADD COLUMN revision_count TINYINT NOT NULL DEFAULT 4');
      console.log('[DB Migration] Added revision_count to lessons.');
    }
    if (!existing.has('revision_intervals')) {
      await pool.query("ALTER TABLE lessons ADD COLUMN revision_intervals JSON DEFAULT ('[0, 1, 2, 7]')");
      console.log('[DB Migration] Added revision_intervals to lessons.');
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_lesson_revisions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        lesson_id INT NOT NULL,
        current_stage INT NOT NULL DEFAULT 0,
        max_stages INT NOT NULL DEFAULT 4,
        stages_data JSON DEFAULT ('{}'),
        next_unlock_at DATETIME DEFAULT NULL,
        notified_unlock_stage INT DEFAULT NULL,
        is_fully_completed TINYINT(1) NOT NULL DEFAULT 0,
        completed_at DATETIME DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_lesson_rev (user_id, lesson_id),
        INDEX idx_rev_user_stage (user_id, is_fully_completed),
        INDEX idx_rev_unlock (next_unlock_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('[DB Schema] Revision tracking schema verified.');
  } catch (err) {
    console.error('[DB Schema] Migration notice:', err.message);
  }
}

/**
 * Idempotently verifies and applies database schema migrations for Private AI Chat Sessions.
 */
export async function ensureChatSessionsSchema() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL DEFAULT 'New Chat',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_chat_sessions_user (user_id, updated_at),
        CONSTRAINT fk_chat_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [cols] = await pool.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lesson_chat_messages'`
    );
    const existing = new Set(cols.map((c) => c.COLUMN_NAME));

    if (!existing.has('session_id')) {
      await pool.query('ALTER TABLE lesson_chat_messages ADD COLUMN session_id INT NULL AFTER lesson_id');
      await pool.query('ALTER TABLE lesson_chat_messages ADD INDEX idx_chat_session (session_id)');
      console.log('[DB Migration] Added session_id to lesson_chat_messages.');
    }

    // Clean up any temporary session_split marker rows
    await pool.query("DELETE FROM lesson_chat_messages WHERE role = 'session_split' OR content = '__SESSION_SPLIT__'");

    // Migrate any legacy unattached private chat messages into an initial chat_sessions row per user
    const [legacyUsers] = await pool.query(
      `SELECT DISTINCT user_id FROM lesson_chat_messages WHERE lesson_id IS NULL AND session_id IS NULL`
    );
    for (const row of legacyUsers) {
      const [[firstUserMsg]] = await pool.query(
        `SELECT content, created_at FROM lesson_chat_messages
         WHERE user_id = ? AND lesson_id IS NULL AND session_id IS NULL AND role = 'user'
         ORDER BY created_at ASC, id ASC LIMIT 1`,
        [row.user_id]
      );
      const title = (firstUserMsg?.content || 'Previous Chat').slice(0, 80);
      const [inserted] = await pool.query(
        `INSERT INTO chat_sessions (user_id, title, created_at, updated_at) VALUES (?, ?, NOW(), NOW())`,
        [row.user_id, title]
      );
      await pool.query(
        `UPDATE lesson_chat_messages SET session_id = ? WHERE user_id = ? AND lesson_id IS NULL AND session_id IS NULL`,
        [inserted.insertId, row.user_id]
      );
    }

    console.log('[DB Schema] Chat sessions schema verified.');
  } catch (err) {
    console.error('[DB Schema] Chat sessions migration notice:', err.message);
  }
}
