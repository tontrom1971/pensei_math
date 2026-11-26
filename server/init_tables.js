const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function init() {
  try {
    console.log('[INIT DB] Creating AI-Assisted Didactic Tables if not exist...');

    // 1. Table: pm_ai_didactic_candidates (AI Candidate Staging Queue)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pm_ai_didactic_candidates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        candidate_code VARCHAR(64) NOT NULL,
        module_id VARCHAR(32) NOT NULL,
        problem_context TEXT NOT NULL,
        expected_value VARCHAR(32) NOT NULL,
        student_entered_value VARCHAR(32) NOT NULL,
        ai_title_th VARCHAR(255) NOT NULL,
        ai_description_th TEXT NOT NULL,
        ai_remediation_advice_th TEXT NOT NULL,
        ai_didactic_hint_th TEXT NOT NULL,
        occurrence_count INT DEFAULT 1,
        confidence_score DECIMAL(3, 2) DEFAULT 0.85,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        first_detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_detected_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        reviewed_by VARCHAR(64) NULL,
        reviewed_at DATETIME NULL,
        INDEX idx_status (status),
        INDEX idx_module (module_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Table: pm_approved_cognitive_bugs (Permanent Approved Didactic Catalog)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pm_approved_cognitive_bugs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        bug_code VARCHAR(64) UNIQUE NOT NULL,
        module_id VARCHAR(32) NOT NULL,
        severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'high',
        title_th VARCHAR(255) NOT NULL,
        title_en VARCHAR(255) NOT NULL,
        description_th TEXT NOT NULL,
        description_en TEXT NOT NULL,
        remediation_advice_th TEXT NOT NULL,
        remediation_advice_en TEXT NOT NULL,
        didactic_hint_template_th TEXT NOT NULL,
        matching_rule_json JSON NULL,
        approved_by VARCHAR(64) NOT NULL,
        approved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_bug_code (bug_code),
        INDEX idx_module (module_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 3. Table: pm_weekly_worksheet_packs (Weekly Personalized Worksheet Packs)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pm_weekly_worksheet_packs (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        week_number INT NOT NULL,
        week_label_th VARCHAR(128) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('active', 'completed', 'archived') DEFAULT 'active',
        approval_status ENUM('auto_approved', 'admin_approved', 'pending_review') DEFAULT 'auto_approved',
        approved_by VARCHAR(64) NULL,
        approved_at DATETIME NULL,
        worksheets_json LONGTEXT NOT NULL,
        total_stars_earned INT DEFAULT 0,
        completion_percentage INT DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_user_status (user_id, status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Table: pm_word_problem_archetypes (IPST Bilingual Word Problem Archetypes)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pm_word_problem_archetypes (
        archetype_id VARCHAR(64) PRIMARY KEY,
        module_id VARCHAR(32) NOT NULL,
        grade_level INT NOT NULL,
        difficulty_level INT NOT NULL,
        ipst_indicator VARCHAR(64) NOT NULL,
        problem_category VARCHAR(64) NOT NULL,
        story_template_th TEXT NOT NULL,
        story_template_en TEXT NOT NULL,
        question_template_th TEXT NOT NULL,
        question_template_en TEXT NOT NULL,
        unit_th VARCHAR(64) NOT NULL,
        unit_en VARCHAR(64) NOT NULL,
        number_sentence_template_th VARCHAR(255) NOT NULL,
        number_sentence_template_en VARCHAR(255) NOT NULL,
        variables_json JSON NOT NULL,
        entity_replacements_json JSON NOT NULL,
        bar_model_spec_json JSON NULL,
        polya_guidance_json JSON NULL,
        is_active TINYINT DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_module_grade (module_id, grade_level)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('[INIT DB] Successfully initialized pm_ai_didactic_candidates, pm_approved_cognitive_bugs, pm_weekly_worksheet_packs, and pm_word_problem_archetypes!');

    // 5. Advance Problem Bank Tables (MySQL / MariaDB)
    const migrationPath = path.join(__dirname, 'migrations', 'add_advance_problem_bank.sql');
    if (fs.existsSync(migrationPath)) {
      const sqlRaw = fs.readFileSync(migrationPath, 'utf8');
      const statements = sqlRaw
        .split(';')
        .map((s) => s.replace(/^--.*$/gm, '').trim())
        .filter((s) => s.length > 0);
      for (const stmt of statements) {
        await pool.query(stmt);
      }
      console.log('[INIT DB] Successfully initialized Advance Problem Bank tables & 15 core patterns!');
    }

    process.exit(0);
  } catch (err) {
    console.error('[INIT DB ERROR]:', err);
    process.exit(1);
  }
}

init();
