const fs = require('fs');
const path = require('path');
const pool = require('../db');

function escSql(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? '1' : '0';
  return "'" + String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'";
}

async function buildSqlPatch(setId = null) {
  const lines = [
    '-- Pensei Math Advance Problem Bank Patch for Plesk MySQL/MariaDB',
    `-- Generated at: ${new Date().toISOString()}`,
    '-- STRICT ISOLATION: Import ONLY into pensei_math_db. NEVER touch vocab_game.',
    'SET NAMES utf8mb4;',
    '',
  ];

  const [sets] = await pool.query(
    setId ? 'SELECT * FROM pm_exam_sets WHERE set_id = ?' : 'SELECT * FROM pm_exam_sets',
    setId ? [setId] : []
  );

  for (const s of sets) {
    lines.push(
      `INSERT INTO pm_exam_sets (set_id, title_th, title_en, source_institution, curriculum_track, session_type, session_number, target_grade, exam_date, recommended_minutes, version, is_published) VALUES (${escSql(s.set_id)}, ${escSql(s.title_th)}, ${escSql(s.title_en)}, ${escSql(s.source_institution)}, ${escSql(s.curriculum_track)}, ${escSql(s.session_type)}, ${escSql(s.session_number)}, ${escSql(s.target_grade)}, ${escSql(s.exam_date ? new Date(s.exam_date).toISOString().slice(0, 10) : null)}, ${escSql(s.recommended_minutes)}, ${escSql(s.version)}, ${escSql(s.is_published)}) ON DUPLICATE KEY UPDATE title_th=VALUES(title_th), version=VALUES(version), is_published=VALUES(is_published);`
    );
  }

  lines.push('');
  const [probs] = await pool.query(
    setId ? 'SELECT * FROM pm_advance_problems WHERE set_id = ? ORDER BY order_in_set ASC' : 'SELECT * FROM pm_advance_problems ORDER BY set_id, order_in_set ASC',
    setId ? [setId] : []
  );

  for (const p of probs) {
    lines.push(
      `INSERT INTO pm_advance_problems (id, set_id, order_in_set, pattern_id, sub_pattern, topic_th, difficulty, question_format, question_th, choices_json, correct_choice_index, numeric_expected_answer, variable_definitions_json, visual_spec_json, spare_image_url, steps_algorithm_json, common_trap_th, explanation_th, tags_json, mirror_problem_json, generator_template_json, source_pdf_ref, ai_ingestion_meta_json, math_standard_validated, is_active) VALUES (${escSql(p.id)}, ${escSql(p.set_id)}, ${escSql(p.order_in_set)}, ${escSql(p.pattern_id)}, ${escSql(p.sub_pattern)}, ${escSql(p.topic_th)}, ${escSql(p.difficulty)}, ${escSql(p.question_format)}, ${escSql(p.question_th)}, ${escSql(p.choices_json)}, ${escSql(p.correct_choice_index)}, ${escSql(p.numeric_expected_answer)}, ${escSql(p.variable_definitions_json)}, ${escSql(p.visual_spec_json)}, ${escSql(p.spare_image_url)}, ${escSql(p.steps_algorithm_json)}, ${escSql(p.common_trap_th)}, ${escSql(p.explanation_th)}, ${escSql(p.tags_json)}, ${escSql(p.mirror_problem_json)}, ${escSql(p.generator_template_json)}, ${escSql(p.source_pdf_ref)}, ${escSql(p.ai_ingestion_meta_json)}, ${escSql(p.math_standard_validated)}, ${escSql(p.is_active)}) ON DUPLICATE KEY UPDATE order_in_set=VALUES(order_in_set), question_th=VALUES(question_th), choices_json=VALUES(choices_json), visual_spec_json=VALUES(visual_spec_json), spare_image_url=VALUES(spare_image_url), steps_algorithm_json=VALUES(steps_algorithm_json), explanation_th=VALUES(explanation_th);`
    );
  }

  return lines.join('\n');
}

if (require.main === module) {
  const setId = process.argv[2] || null;
  buildSqlPatch(setId)
    .then((sql) => {
      const outPath = path.join(__dirname, '..', 'migrations', `plesk_patch_${setId || 'all'}.sql`);
      fs.writeFileSync(outPath, sql, 'utf8');
      console.log(`[PATCH EXPORTED] ${outPath}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('[PATCH EXPORT ERROR]:', err);
      process.exit(1);
    });
}

module.exports = { buildSqlPatch };
