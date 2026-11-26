const express = require('express');
const router = express.Router();
const pool = require('../db');
const { validateExamPackBundle } = require('../validators/advanceProblemValidator');

/**
 * Local-Only Guard: Ingestion, PDF AI Extraction, and Patch Export
 * are strictly allowed ONLY on localhost development environments.
 */
function requireLocalhostOnly(req, res, next) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Local-only endpoint is disabled in production.' });
  }
  const host = (req.hostname || '').toLowerCase();
  const ip = req.ip || req.connection?.remoteAddress || '';
  const isLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '::ffff:127.0.0.1';

  if (!isLocal) {
    return res.status(403).json({ error: 'Access denied: Localhost only.' });
  }
  next();
}

function parseJsonSafe(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

async function upsertExamPackBundle(bundle) {
  const validation = validateExamPackBundle(bundle);
  if (!validation.valid) {
    const err = new Error('Validation failed');
    err.validationErrors = validation.errors;
    err.statusCode = 400;
    throw err;
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const s = bundle.examSet;
    await conn.query(
      `INSERT INTO pm_exam_sets
        (set_id, title_th, title_en, source_institution, curriculum_track, session_type, session_number, target_grade, exam_date, recommended_minutes, version, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        title_th = VALUES(title_th),
        title_en = VALUES(title_en),
        source_institution = VALUES(source_institution),
        curriculum_track = VALUES(curriculum_track),
        session_type = VALUES(session_type),
        session_number = VALUES(session_number),
        target_grade = VALUES(target_grade),
        exam_date = VALUES(exam_date),
        recommended_minutes = VALUES(recommended_minutes),
        version = VALUES(version),
        is_published = VALUES(is_published)`,
      [
        s.setId,
        s.titleTh,
        s.titleEn || null,
        s.sourceInstitution || 'PCSHS (จุฬาภรณราชวิทยาลัย)',
        s.curriculumTrack || 'advance_math',
        s.sessionType || 'classwork',
        s.sessionNumber ?? null,
        s.targetGrade || 'ป.6 สอบเข้า ม.1',
        s.examDate || null,
        s.recommendedMinutes || 60,
        s.version || 1,
        s.isPublished !== false ? 1 : 0,
      ]
    );

    for (const p of bundle.problems) {
      await conn.query(
        `INSERT INTO pm_advance_problems
          (id, set_id, order_in_set, pattern_id, sub_pattern, topic_th, difficulty, question_format,
           question_th, choices_json, correct_choice_index, numeric_expected_answer,
           variable_definitions_json, visual_spec_json, spare_image_url, steps_algorithm_json,
           common_trap_th, explanation_th, tags_json, mirror_problem_json, generator_template_json,
           source_pdf_ref, ai_ingestion_meta_json, math_standard_validated, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
          set_id = VALUES(set_id),
          order_in_set = VALUES(order_in_set),
          pattern_id = VALUES(pattern_id),
          sub_pattern = VALUES(sub_pattern),
          topic_th = VALUES(topic_th),
          difficulty = VALUES(difficulty),
          question_format = VALUES(question_format),
          question_th = VALUES(question_th),
          choices_json = VALUES(choices_json),
          correct_choice_index = VALUES(correct_choice_index),
          numeric_expected_answer = VALUES(numeric_expected_answer),
          variable_definitions_json = VALUES(variable_definitions_json),
          visual_spec_json = VALUES(visual_spec_json),
          spare_image_url = VALUES(spare_image_url),
          steps_algorithm_json = VALUES(steps_algorithm_json),
          common_trap_th = VALUES(common_trap_th),
          explanation_th = VALUES(explanation_th),
          tags_json = VALUES(tags_json),
          mirror_problem_json = VALUES(mirror_problem_json),
          generator_template_json = VALUES(generator_template_json),
          source_pdf_ref = VALUES(source_pdf_ref),
          ai_ingestion_meta_json = VALUES(ai_ingestion_meta_json),
          math_standard_validated = VALUES(math_standard_validated),
          is_active = 1`,
        [
          p.id,
          s.setId,
          p.orderInSet,
          p.patternId,
          p.subPattern || null,
          p.topicTh,
          p.difficulty || 3,
          p.questionFormat || 'multiple_choice',
          p.questionTh,
          JSON.stringify(p.choices || []),
          p.correctChoiceIndex ?? null,
          p.numericExpectedAnswer !== undefined && p.numericExpectedAnswer !== null ? String(p.numericExpectedAnswer) : null,
          JSON.stringify(p.variableDefinitions || []),
          p.visualSpec ? JSON.stringify(p.visualSpec) : null,
          p.spareImageUrl || null,
          JSON.stringify(p.stepsAlgorithm || []),
          p.commonTrapTh || '',
          p.explanationTh || '',
          JSON.stringify(p.tags || []),
          p.mirrorProblem ? JSON.stringify(p.mirrorProblem) : null,
          p.generatorTemplate ? JSON.stringify(p.generatorTemplate) : null,
          p.sourcePdfRef || null,
          p.aiIngestionMeta ? JSON.stringify(p.aiIngestionMeta) : null,
          1,
        ]
      );

      if (p.spareImageUrl) {
        const assetId = `${p.id}_spare`;
        await conn.query(
          `INSERT INTO pm_problem_assets
            (asset_id, problem_id, choice_key, asset_role, file_path, mime_type, source_pdf_page)
           VALUES (?, ?, NULL, 'spare_original', ?, 'image/png', ?)
           ON DUPLICATE KEY UPDATE
            file_path = VALUES(file_path),
            source_pdf_page = VALUES(source_pdf_page)`,
          [assetId, p.id, p.spareImageUrl, p.sourcePdfPage || null]
        );
      }
    }

    await conn.commit();
    return { setId: s.setId, problemCount: bundle.problems.length };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// 1. GET /api/advance/patterns
router.get('/patterns', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pm_problem_patterns WHERE is_active = 1 ORDER BY pattern_id ASC');
    res.json({
      success: true,
      patterns: rows.map((r) => ({
        patternId: r.pattern_id,
        categoryTh: r.category_th,
        categoryEn: r.category_en,
        descriptionTh: r.description_th,
        defaultVisualType: r.default_visual_type,
        stepBlueprint: parseJsonSafe(r.step_blueprint_json, []),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. GET /api/advance/sets
router.get('/sets', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, COUNT(p.id) AS problem_count
      FROM pm_exam_sets s
      LEFT JOIN pm_advance_problems p ON s.set_id = p.set_id AND p.is_active = 1
      WHERE s.is_published = 1
      GROUP BY s.set_id
      ORDER BY s.exam_date ASC, s.session_number ASC, s.created_at ASC
    `);
    res.json({
      success: true,
      sets: rows.map((r) => ({
        setId: r.set_id,
        titleTh: r.title_th,
        titleEn: r.title_en,
        sourceInstitution: r.source_institution,
        curriculumTrack: r.curriculum_track,
        sessionType: r.session_type,
        sessionNumber: r.session_number,
        targetGrade: r.target_grade,
        examDate: r.exam_date,
        recommendedMinutes: r.recommended_minutes,
        version: r.version,
        problemCount: Number(r.problem_count || 0),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. GET /api/advance/problems
router.get('/problems', async (req, res) => {
  const { setId, patternId, difficulty, search } = req.query;
  try {
    let sql = 'SELECT * FROM pm_advance_problems WHERE is_active = 1';
    const params = [];

    if (setId && setId !== 'all') {
      sql += ' AND set_id = ?';
      params.push(setId);
    }
    if (patternId && patternId !== 'all') {
      sql += ' AND pattern_id = ?';
      params.push(patternId);
    }
    if (difficulty) {
      sql += ' AND difficulty = ?';
      params.push(Number(difficulty));
    }
    if (search) {
      sql += ' AND (question_th LIKE ? OR topic_th LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY order_in_set ASC';
    const [rows] = await pool.query(sql, params);

    const problems = rows.map((r) => ({
      id: r.id,
      setId: r.set_id,
      orderInSet: r.order_in_set,
      patternId: r.pattern_id,
      subPattern: r.sub_pattern,
      topicTh: r.topic_th,
      difficulty: r.difficulty,
      questionFormat: r.question_format,
      questionTh: r.question_th,
      choices: parseJsonSafe(r.choices_json, []),
      correctChoiceIndex: r.correct_choice_index,
      numericExpectedAnswer: r.numeric_expected_answer,
      variableDefinitions: parseJsonSafe(r.variable_definitions_json, []),
      visualSpec: parseJsonSafe(r.visual_spec_json, null),
      spareImageUrl: r.spare_image_url,
      stepsAlgorithm: parseJsonSafe(r.steps_algorithm_json, []),
      commonTrapTh: r.common_trap_th,
      explanationTh: r.explanation_th,
      tags: parseJsonSafe(r.tags_json, []),
      mirrorProblem: parseJsonSafe(r.mirror_problem_json, null),
      generatorTemplate: parseJsonSafe(r.generator_template_json, null),
      sourcePdfRef: r.source_pdf_ref,
    }));

    res.json({ success: true, count: problems.length, problems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. POST /api/advance/ingest-pack (Local-Only)
router.post('/ingest-pack', requireLocalhostOnly, async (req, res) => {
  try {
    const result = await upsertExamPackBundle(req.body);
    res.json({ success: true, ...result });
  } catch (err) {
    if (err.validationErrors) {
      return res.status(400).json({ success: false, errors: err.validationErrors });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. POST /api/advance/attempts
router.post('/attempts', async (req, res) => {
  const { userId = 1, problemId, isMirror = false, selectedChoiceIndex = null, numericAnswerEntered = null, isCorrect = false, stepProgress = null, durationSeconds = 0 } = req.body;
  if (!problemId) return res.status(400).json({ error: 'problemId is required' });

  try {
    await pool.query(
      `INSERT INTO pm_advance_attempts
        (user_id, problem_id, is_mirror, selected_choice_index, numeric_answer_entered, is_correct, step_progress_json, duration_seconds)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        selected_choice_index = VALUES(selected_choice_index),
        numeric_answer_entered = VALUES(numeric_answer_entered),
        is_correct = VALUES(is_correct),
        step_progress_json = VALUES(step_progress_json),
        duration_seconds = VALUES(duration_seconds),
        attempted_at = CURRENT_TIMESTAMP`,
      [
        userId,
        problemId,
        isMirror ? 1 : 0,
        selectedChoiceIndex,
        numericAnswerEntered !== null ? String(numericAnswerEntered) : null,
        isCorrect ? 1 : 0,
        stepProgress ? JSON.stringify(stepProgress) : null,
        durationSeconds,
      ]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. GET /api/advance/export-patch (Local-Only SQL Patch Generator for Plesk)
router.get('/export-patch', requireLocalhostOnly, async (req, res) => {
  const { setId } = req.query;
  try {
    const { buildSqlPatch } = require('../scripts/export_sql_patch');
    const sqlText = await buildSqlPatch(setId || null);
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="plesk_patch_${setId || 'all'}.sql"`);
    res.send(sqlText);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = { router, upsertExamPackBundle };
