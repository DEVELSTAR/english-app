import { SchemaType } from '@google/generative-ai';
import pool from '../config/db.js';

function stripHtml(html) {
  if (!html) return '';
  return String(html)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x20;|&\#32;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const AI_DB_FUNCTION_DECLARATIONS = [
  {
    name: 'get_curriculum_stats',
    description:
      'Get live counts of published lessons, categories breakdown, and the current logged-in student progress (completed lessons, in-progress lessons, revisions due, and notes count). Use this when the user asks how many lessons exist, how many they completed, or about their progress.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {},
    },
  },
  {
    name: 'get_completed_lessons_content',
    description:
      'Fetch the titles, topics, categories, and lesson text of lessons the current student has completed (or started). Use this to prepare MCQs, quizzes, fill-in-the-blanks, or practice questions based on what the student has learned so far.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        limit: {
          type: SchemaType.INTEGER,
          description: 'Number of lessons to fetch (1 to 8, default 5).',
        },
        category_name: {
          type: SchemaType.STRING,
          description: 'Optional category name filter (e.g. "Daily Classes").',
        },
        include_in_progress: {
          type: SchemaType.BOOLEAN,
          description: 'If true, also include lessons the student has started but not finished.',
        },
      },
    },
  },
  {
    name: 'search_lessons',
    description:
      'Search published lessons by keyword in title, topic, or content, or list lessons in a category.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: {
          type: SchemaType.STRING,
          description: 'Keyword to search for (optional).',
        },
        category_name: {
          type: SchemaType.STRING,
          description: 'Optional category name filter.',
        },
        limit: {
          type: SchemaType.INTEGER,
          description: 'Maximum results (1 to 20, default 10).',
        },
      },
    },
  },
  {
    name: 'run_readonly_query',
    description:
      'Execute a strictly read-only MySQL SELECT query for custom questions about lessons, categories, notes, comments, or the current student progress. NEVER use INSERT, UPDATE, DELETE, DROP, ALTER, or access the users table.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        sql: {
          type: SchemaType.STRING,
          description:
            'A single MySQL SELECT query (no trailing semicolon). Allowed tables: lessons, categories, student_lesson_revisions, lesson_completions, notes, lesson_comments. Always filter student_lesson_revisions and lesson_completions by the current user_id.',
        },
      },
      required: ['sql'],
    },
  },
];

const FORBIDDEN_SQL_REGEX =
  /\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|RENAME|CALL|EXEC|EXECUTE|SET|SHOW|DESCRIBE|EXPLAIN|USE|LOCK|UNLOCK|INTO\s+OUTFILE|INTO\s+DUMPFILE|LOAD_FILE|BENCHMARK|SLEEP)\b/i;

const FORBIDDEN_TABLES_REGEX =
  /\b(users|activity_logs|notifications|note_shares|lesson_chat_messages|chat_sessions|information_schema|mysql|performance_schema|sys)\b/i;

export function validateReadOnlySql(rawSql) {
  if (!rawSql || typeof rawSql !== 'string') {
    throw new Error('SQL query must be a non-empty string.');
  }

  let sql = rawSql.trim().replace(/;+\s*$/, '');

  // Block multi-statements or comments
  if (sql.includes(';') || sql.includes('--') || sql.includes('/*') || sql.includes('*/')) {
    throw new Error('Multiple statements or SQL comments are not permitted.');
  }

  if (!/^(SELECT|WITH)\b/i.test(sql)) {
    throw new Error('Only read-only SELECT queries are permitted.');
  }

  if (FORBIDDEN_SQL_REGEX.test(sql)) {
    throw new Error('Query contains forbidden write or administrative keywords.');
  }

  if (FORBIDDEN_TABLES_REGEX.test(sql)) {
    throw new Error('Access to sensitive or system tables is not permitted.');
  }

  // Enforce LIMIT 50 max
  const limitMatch = sql.match(/\bLIMIT\s+(\d+)(?:\s*,\s*(\d+))?/i);
  if (!limitMatch) {
    sql = `${sql} LIMIT 50`;
  } else {
    const count = parseInt(limitMatch[2] || limitMatch[1], 10);
    if (count > 50) {
      sql = sql.replace(/\bLIMIT\s+\d+(?:\s*,\s*\d+)?/i, 'LIMIT 50');
    }
  }

  return sql;
}

export async function executeAiDbTool(name, args = {}, userId) {
  switch (name) {
    case 'get_curriculum_stats': {
      const [[lessonTotals]] = await pool.query(
        'SELECT COUNT(*) AS total_published_lessons FROM lessons WHERE status = 1'
      );

      const [categoryRows] = await pool.query(`
        SELECT c.id, c.name, c.slug, COUNT(l.id) AS lesson_count
        FROM categories c
        LEFT JOIN lessons l ON l.category_id = c.id AND l.status = 1
        GROUP BY c.id, c.name, c.slug
        ORDER BY c.order_index ASC, c.id ASC
      `);

      const [revRows] = await pool.query(
        `SELECT r.lesson_id, r.current_stage, r.max_stages, r.is_fully_completed, r.next_unlock_at
         FROM student_lesson_revisions r
         JOIN lessons l ON l.id = r.lesson_id AND l.status = 1
         WHERE r.user_id = ?`,
        [userId]
      );

      const completedCount = revRows.filter((r) => r.is_fully_completed).length;
      const inProgressCount = revRows.filter((r) => !r.is_fully_completed && r.current_stage > 0).length;
      const now = Date.now();
      const revisionsDueCount = revRows.filter(
        (r) =>
          !r.is_fully_completed &&
          r.current_stage > 0 &&
          (!r.next_unlock_at || new Date(r.next_unlock_at).getTime() <= now)
      ).length;

      const [[notesRow]] = await pool.query(
        'SELECT COUNT(*) AS my_notes_count FROM notes WHERE user_id = ?',
        [userId]
      );

      return {
        current_user_id: userId,
        total_published_lessons: Number(lessonTotals.total_published_lessons || 0),
        categories: categoryRows,
        student_progress: {
          completed_lessons: completedCount,
          in_progress_lessons: inProgressCount,
          revisions_due_now: revisionsDueCount,
          my_notes_count: Number(notesRow.my_notes_count || 0),
        },
      };
    }

    case 'get_completed_lessons_content': {
      const limit = Math.min(8, Math.max(1, parseInt(args.limit || 5, 10)));
      const includeInProgress = Boolean(args.include_in_progress);
      const categoryName = args.category_name ? String(args.category_name).trim() : null;

      let sql = `
        SELECT l.id, l.title, l.topic, l.lesson_date, c.name AS category_name,
               r.current_stage, r.max_stages, r.is_fully_completed, l.content
        FROM student_lesson_revisions r
        JOIN lessons l ON l.id = r.lesson_id AND l.status = 1
        LEFT JOIN categories c ON c.id = l.category_id
        WHERE r.user_id = ?
          AND ${includeInProgress ? '(r.is_fully_completed = 1 OR r.current_stage > 0)' : 'r.is_fully_completed = 1'}
      `;
      const params = [userId];

      if (categoryName) {
        sql += ' AND c.name LIKE ?';
        params.push(`%${categoryName}%`);
      }

      sql += ' ORDER BY r.updated_at DESC LIMIT ?';
      params.push(limit);

      let [rows] = await pool.query(sql, params);

      // Fallback: if no fully completed lessons yet, fetch started lessons
      if (rows.length === 0 && !includeInProgress) {
        const [startedRows] = await pool.query(
          `SELECT l.id, l.title, l.topic, l.lesson_date, c.name AS category_name,
                  r.current_stage, r.max_stages, r.is_fully_completed, l.content
           FROM student_lesson_revisions r
           JOIN lessons l ON l.id = r.lesson_id AND l.status = 1
           LEFT JOIN categories c ON c.id = l.category_id
           WHERE r.user_id = ? AND r.current_stage > 0
           ORDER BY r.updated_at DESC LIMIT ?`,
          [userId, limit]
        );
        rows = startedRows;
      }

      return {
        count: rows.length,
        lessons: rows.map((r) => ({
          id: r.id,
          title: r.title,
          topic: r.topic,
          lesson_date: r.lesson_date,
          category_name: r.category_name,
          current_stage: r.current_stage,
          max_stages: r.max_stages,
          is_fully_completed: Boolean(r.is_fully_completed),
          content_excerpt: stripHtml(r.content).slice(0, 2200),
        })),
      };
    }

    case 'search_lessons': {
      const limit = Math.min(20, Math.max(1, parseInt(args.limit || 10, 10)));
      const q = args.query ? String(args.query).trim() : '';
      const categoryName = args.category_name ? String(args.category_name).trim() : '';

      let sql = `
        SELECT l.id, l.title, l.topic, l.lesson_date, c.name AS category_name
        FROM lessons l
        LEFT JOIN categories c ON c.id = l.category_id
        WHERE l.status = 1
      `;
      const params = [];

      if (q) {
        sql += ' AND (l.title LIKE ? OR l.topic LIKE ? OR l.content LIKE ?)';
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (categoryName) {
        sql += ' AND c.name LIKE ?';
        params.push(`%${categoryName}%`);
      }

      sql += ' ORDER BY l.lesson_date DESC, l.id DESC LIMIT ?';
      params.push(limit);

      const [rows] = await pool.query(sql, params);
      return { count: rows.length, lessons: rows };
    }

    case 'run_readonly_query': {
      const safeSql = validateReadOnlySql(args.sql);
      const [rows] = await pool.query({ sql: safeSql, timeout: 4000 });
      return {
        executed_sql: safeSql,
        row_count: Array.isArray(rows) ? rows.length : 0,
        rows: Array.isArray(rows) ? rows.slice(0, 50) : [],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
