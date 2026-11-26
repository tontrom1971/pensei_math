const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const { router: advanceProblemRoutes } = require('./routes/advanceProblemRoutes');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api/advance', advanceProblemRoutes);

// 1. Health check
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 as healthy, DATABASE() as db');
    res.json({ status: 'ok', database: rows[0].db });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

// 2. Google OAuth / User Sign In
app.post('/api/auth/google', async (req, res) => {
  const { googleId, email, displayName, avatarUrl } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    // Check if user exists
    const [existing] = await pool.query('SELECT * FROM pm_users WHERE email = ?', [email]);

    let user;
    if (existing.length > 0) {
      user = existing[0];
      // Update last login
      await pool.query(
        'UPDATE pm_users SET last_login_at = CURRENT_TIMESTAMP, google_id = COALESCE(?, google_id), avatar_url = COALESCE(?, avatar_url) WHERE id = ?',
        [googleId, avatarUrl, user.id]
      );
    } else {
      // Create new user with 7-day free trial
      const [insertResult] = await pool.query(
        `INSERT INTO pm_users 
          (google_id, email, display_name, avatar_url, membership_tier, trial_expires_at) 
         VALUES (?, ?, ?, ?, 'trial', DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 7 DAY))`,
        [googleId || null, email, displayName || email.split('@')[0], avatarUrl || null]
      );
      const [newUserRows] = await pool.query('SELECT * FROM pm_users WHERE id = ?', [insertResult.insertId]);
      user = newUserRows[0];
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        membershipTier: user.membership_tier,
        registeredAt: user.registered_at,
        trialExpiresAt: user.trial_expires_at,
        vipExpiresAt: user.vip_expires_at
      }
    });
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Authentication failed', details: err.message });
  }
});

// 3. User info
app.get('/api/user/me', async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'User ID required' });

  try {
    const [rows] = await pool.query('SELECT * FROM pm_users WHERE id = ?', [userId]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Promo Code Redemption
app.post('/api/promo/redeem', async (req, res) => {
  const { userId, promoCode } = req.body;
  if (!userId || !promoCode) {
    return res.status(400).json({ error: 'userId and promoCode are required' });
  }

  const cleanCode = promoCode.trim().toUpperCase();

  try {
    // 1. Find promo code
    const [promoRows] = await pool.query(
      'SELECT * FROM pm_promotions WHERE code = ? AND is_active = 1',
      [cleanCode]
    );

    if (promoRows.length === 0) {
      return res.status(404).json({ error: 'โค้ดโปรโมชั่นไม่ถูกต้องหรือถูกระงับแล้ว' });
    }

    const promo = promoRows[0];

    // Check expiration
    if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      return res.status(400).json({ error: 'โค้ดโปรโมชั่นนี้หมดอายุแล้ว' });
    }

    // Check usage count
    if (promo.max_redemptions && promo.current_redemptions >= promo.max_redemptions) {
      return res.status(400).json({ error: 'โค้ดโปรโมชั่นนี้ถูกใช้ครบตามสิทธิ์แล้ว' });
    }

    // Check if user already redeemed this code
    const [alreadyUsed] = await pool.query(
      'SELECT * FROM pm_promotion_redemptions WHERE user_id = ? AND promotion_id = ?',
      [userId, promo.id]
    );

    if (alreadyUsed.length > 0) {
      return res.status(400).json({ error: 'คุณเคยใช้โค้ดโปรโมชั่นนี้ไปแล้ว' });
    }

    // Redeem promo: add days to user's vip_expires_at
    const bonusDays = promo.bonus_days || 30;

    await pool.query(
      `UPDATE pm_users 
       SET 
         membership_tier = 'vip',
         vip_expires_at = DATE_ADD(COALESCE(GREATEST(vip_expires_at, CURRENT_TIMESTAMP), CURRENT_TIMESTAMP), INTERVAL ? DAY)
       WHERE id = ?`,
      [bonusDays, userId]
    );

    // Record redemption
    await pool.query(
      'INSERT INTO pm_promotion_redemptions (user_id, promotion_id) VALUES (?, ?)',
      [userId, promo.id]
    );

    // Increment promotion count
    await pool.query(
      'UPDATE pm_promotions SET current_redemptions = current_redemptions + 1 WHERE id = ?',
      [promo.id]
    );

    // Fetch updated user
    const [updatedUser] = await pool.query('SELECT * FROM pm_users WHERE id = ?', [userId]);

    res.json({
      success: true,
      message: `สำเร็จ! คุณได้รับสิทธิ์ VIP เพิ่ม ${bonusDays} วัน`,
      bonusDays,
      vipExpiresAt: updatedUser[0].vip_expires_at
    });
  } catch (err) {
    console.error('Promo error:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการแลกรับโค้ด', details: err.message });
  }
});

// 5. Telemetry & Cognitive Event Sync
app.post('/api/telemetry/sync', async (req, res) => {
  const { userId, events } = req.body;
  if (!events || !Array.isArray(events)) {
    return res.status(400).json({ error: 'events array is required' });
  }

  try {
    // Ensure we have a valid user_id (default to 1 or create guest if needed)
    let validUserId = userId;
    const [userRows] = await pool.query('SELECT id FROM pm_users WHERE id = ?', [validUserId]);
    if (userRows.length === 0) {
      const [allUsers] = await pool.query('SELECT id FROM pm_users ORDER BY id ASC LIMIT 1');
      if (allUsers.length > 0) {
        validUserId = allUsers[0].id;
      } else {
        const [guest] = await pool.query(
          "INSERT INTO pm_users (email, display_name, membership_tier) VALUES ('guest@penseiapp.local', 'นักเรียนทดลองเล่น', 'trial')"
        );
        validUserId = guest.insertId;
      }
    }

    for (const ev of events) {
      // 1. Insert event into pm_cognitive_event_stream
      await pool.query(
        `INSERT INTO pm_cognitive_event_stream 
          (user_id, session_id, problem_id, module_category, step_key, 
           expected_value, final_entered_value, keystroke_history, hesitation_ms, 
           total_step_duration_ms, backspace_count, is_correct, cognitive_error_code, confidence_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          validUserId,
          ev.sessionId || 'session_default',
          ev.problemId || 'prob_default',
          ev.moduleId || 'arithmetic',
          ev.stepKey || 'step_0',
          ev.expectedValue || '',
          ev.enteredValue || '',
          typeof ev.keystrokeHistory === 'string' ? ev.keystrokeHistory : JSON.stringify(ev.keystrokeHistory || []),
          ev.hesitationMs || 0,
          ev.totalDurationMs || 0,
          ev.backspaceCount || 0,
          ev.isCorrect ? 1 : 0,
          ev.diagnosedBugCode || null,
          ev.confidenceScore || (ev.isCorrect ? 1.0 : 0.8)
        ]
      );

      // 2. If this was a multiplication step with factors, update pm_times_table_fluency_matrix
      const fA = ev.factorA;
      const fB = ev.factorB;
      if (fA && fB && fA >= 1 && fA <= 12 && fB >= 1 && fB <= 12) {
        const status = ev.isCorrect
          ? (ev.hesitationMs > 4500 ? 'struggling' : ev.hesitationMs > 2800 ? 'slow_retrieval' : 'mastered')
          : 'struggling';

        await pool.query(
          `INSERT INTO pm_times_table_fluency_matrix
            (user_id, factor_a, factor_b, avg_hesitation_ms, total_attempts, correct_attempts, fluency_status)
           VALUES (?, ?, ?, ?, 1, ?, ?)
           ON DUPLICATE KEY UPDATE
            total_attempts = total_attempts + 1,
            correct_attempts = correct_attempts + VALUES(correct_attempts),
            avg_hesitation_ms = ROUND((avg_hesitation_ms * total_attempts + VALUES(avg_hesitation_ms)) / (total_attempts + 1)),
            fluency_status = VALUES(fluency_status),
            last_tested_at = CURRENT_TIMESTAMP`,
          [
            validUserId,
            fA,
            fB,
            ev.hesitationMs || 2000,
            ev.isCorrect ? 1 : 0,
            status
          ]
        );
      }

      // 3. If a cognitive bug was diagnosed, record or increment in pm_student_misconceptions
      if (!ev.isCorrect && ev.diagnosedBugCode) {
        await pool.query(
          `INSERT INTO pm_student_misconceptions
            (user_id, domain, misconception_tag, title_th, title_en, description_th, occurrence_count, status)
           VALUES (?, ?, ?, ?, ?, ?, 1, 'active')
           ON DUPLICATE KEY UPDATE
            occurrence_count = occurrence_count + 1,
            last_detected_at = CURRENT_TIMESTAMP`,
          [
            validUserId,
            ev.moduleId || 'arithmetic',
            ev.diagnosedBugCode,
            `ข้อผิดพลาด ${ev.diagnosedBugCode}`,
            `Misconception ${ev.diagnosedBugCode}`,
            `ตรวจพบข้อผิดพลาด ${ev.diagnosedBugCode} ในขั้นตอน ${ev.stepKey}`
          ]
        );
      }
    }

    res.json({ success: true, processedEvents: events.length, userId: validUserId });
  } catch (err) {
    console.error('Telemetry sync error:', err);
    res.status(500).json({ error: 'Telemetry sync failed', details: err.message });
  }
});

// ==========================================
// 6. AI Didactic Curation Hub Endpoints
// ==========================================

// 6.1 Record an unclassified candidate from Gemini AI
app.post('/api/telemetry/ai-candidate', async (req, res) => {
  try {
    const {
      candidateCode,
      moduleId,
      problemContext,
      expectedValue,
      studentEnteredValue,
      aiTitleTh,
      aiDescriptionTh,
      aiRemediationAdviceTh,
      aiDidacticHintTh,
      confidenceScore
    } = req.body;

    if (!moduleId || !expectedValue || !studentEnteredValue) {
      return res.status(400).json({ error: 'Missing required candidate telemetry parameters' });
    }

    // Check if duplicate pending candidate exists
    const [existing] = await pool.query(
      `SELECT id, occurrence_count FROM pm_ai_didactic_candidates 
       WHERE module_id = ? AND expected_value = ? AND student_entered_value = ? AND status = 'pending'
       LIMIT 1`,
      [moduleId, expectedValue, studentEnteredValue]
    );

    if (existing.length > 0) {
      const candidateId = existing[0].id;
      await pool.query(
        `UPDATE pm_ai_didactic_candidates 
         SET occurrence_count = occurrence_count + 1, last_detected_at = CURRENT_TIMESTAMP 
         WHERE id = ?`,
        [candidateId]
      );
      return res.json({ success: true, candidateId, action: 'incremented' });
    }

    // Insert new candidate
    const code = candidateCode || `CAND_${moduleId.toUpperCase()}_${Date.now().toString(36)}`;
    const [result] = await pool.query(
      `INSERT INTO pm_ai_didactic_candidates 
        (candidate_code, module_id, problem_context, expected_value, student_entered_value,
         ai_title_th, ai_description_th, ai_remediation_advice_th, ai_didactic_hint_th,
         occurrence_count, confidence_score, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'pending')`,
      [
        code,
        moduleId,
        problemContext || `โจทย์ในโมดูล ${moduleId}`,
        expectedValue,
        studentEnteredValue,
        aiTitleTh || 'ข้อวินิจฉัยจากระบบอัจฉริยะ',
        aiDescriptionTh || 'เด็กอาจคำนวณผิดพลาดในขั้นตอนนี้',
        aiRemediationAdviceTh || 'ทบทวนหลักการคำนวณพื้นฐาน',
        aiDidacticHintTh || 'ลองทบทวนดูอีกครั้งนะ',
        confidenceScore || 0.85
      ]
    );

    res.json({ success: true, candidateId: result.insertId, action: 'inserted' });
  } catch (err) {
    console.error('AI candidate recording error:', err);
    res.status(500).json({ error: 'Failed to record AI candidate', details: err.message });
  }
});

// 6.2 Get all pending AI candidates for admin curation
app.get('/api/admin/ai-candidates', async (req, res) => {
  try {
    const [candidates] = await pool.query(
      `SELECT * FROM pm_ai_didactic_candidates 
       WHERE status = 'pending' 
       ORDER BY occurrence_count DESC, id DESC 
       LIMIT 50`
    );
    res.json({ success: true, candidates });
  } catch (err) {
    console.error('Fetch AI candidates error:', err);
    res.status(500).json({ error: 'Failed to fetch AI candidates', details: err.message });
  }
});

// 6.3 Approve candidate and promote to permanent catalog
app.post('/api/admin/ai-candidates/:id/approve', async (req, res) => {
  const candidateId = parseInt(req.params.id, 10);
  const { titleTh, descriptionTh, remediationAdviceTh, didacticHintTh, approvedBy } = req.body;

  try {
    const [candidates] = await pool.query(
      'SELECT * FROM pm_ai_didactic_candidates WHERE id = ?',
      [candidateId]
    );

    if (candidates.length === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const c = candidates[0];
    const finalBugCode = c.candidate_code.startsWith('CAND_')
      ? c.candidate_code.replace('CAND_', 'PERM_')
      : `PERM_${c.candidate_code}`;

    const finalTitleTh = titleTh || c.ai_title_th;
    const finalDescTh = descriptionTh || c.ai_description_th;
    const finalAdviceTh = remediationAdviceTh || c.ai_remediation_advice_th;
    const finalHintTh = didacticHintTh || c.ai_didactic_hint_th;
    const reviewer = approvedBy || 'Admin';

    // Insert into permanent approved catalog
    await pool.query(
      `INSERT INTO pm_approved_cognitive_bugs 
        (bug_code, module_id, severity, title_th, title_en, description_th, description_en,
         remediation_advice_th, remediation_advice_en, didactic_hint_template_th, approved_by)
       VALUES (?, ?, 'high', ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
        title_th = VALUES(title_th),
        description_th = VALUES(description_th),
        remediation_advice_th = VALUES(remediation_advice_th),
        didactic_hint_template_th = VALUES(didactic_hint_template_th),
        approved_by = VALUES(approved_by),
        approved_at = CURRENT_TIMESTAMP`,
      [
        finalBugCode,
        c.module_id,
        finalTitleTh,
        finalTitleTh,
        finalDescTh,
        finalDescTh,
        finalAdviceTh,
        finalAdviceTh,
        finalHintTh,
        reviewer
      ]
    );

    // Update candidate status to approved
    await pool.query(
      `UPDATE pm_ai_didactic_candidates 
       SET status = 'approved', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [reviewer, candidateId]
    );

    res.json({
      success: true,
      message: 'อนุมัติและบรรจุเข้าคลังคำแนะนำถาวรสำเร็จ!',
      bugCode: finalBugCode
    });
  } catch (err) {
    console.error('Approve candidate error:', err);
    res.status(500).json({ error: 'Failed to approve candidate', details: err.message });
  }
});

// 6.4 Reject candidate
app.post('/api/admin/ai-candidates/:id/reject', async (req, res) => {
  const candidateId = parseInt(req.params.id, 10);
  const { reviewedBy } = req.body;

  try {
    await pool.query(
      `UPDATE pm_ai_didactic_candidates 
       SET status = 'rejected', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [reviewedBy || 'Admin', candidateId]
    );

    res.json({ success: true, message: 'ปฏิเสธข้อเสนอนี้แล้ว' });
  } catch (err) {
    console.error('Reject candidate error:', err);
    res.status(500).json({ error: 'Failed to reject candidate', details: err.message });
  }
});

// 6.5 Get all permanent approved dynamic bugs
app.get('/api/telemetry/approved-bugs', async (req, res) => {
  try {
    const [bugs] = await pool.query(
      'SELECT * FROM pm_approved_cognitive_bugs ORDER BY approved_at DESC'
    );
    res.json({ success: true, bugs });
  } catch (err) {
    console.error('Fetch approved bugs error:', err);
    res.status(500).json({ error: 'Failed to fetch approved bugs', details: err.message });
  }
});

// 7. Reset Student / Admin Learning History (Clean slate as if newly registered)
app.post('/api/admin/reset-learning-history', async (req, res) => {
  try {
    // Strictly isolated to student telemetry and play progress in pensei_math_db
    // NEVER touches question bank, worksheets curriculum, or AI didactic catalog
    await pool.query('DELETE FROM pm_cognitive_event_stream');
    await pool.query('DELETE FROM pm_student_misconceptions');
    await pool.query('DELETE FROM pm_times_table_fluency_matrix');
    try {
      await pool.query('DELETE FROM pm_completed_worksheets');
    } catch {}
    try {
      await pool.query('DELETE FROM pm_weekly_worksheet_packs');
    } catch {}
    await pool.query('UPDATE pm_users SET total_stars = 0, current_streak = 0, best_streak = 0');

    console.log('[RESET] Student learning history cleared successfully from pensei_math_db');
    res.json({ success: true, message: 'เคลียร์ประวัติการเรียนทั้งหมดเรียบร้อยแล้ว' });
  } catch (err) {
    console.error('Reset learning history error:', err);
    res.status(500).json({ error: 'Failed to reset learning history', details: err.message });
  }
});

// 8. Weekly Worksheet Packs API
// 8.1 Fetch weekly packs for user
app.get('/api/weekly-packs/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM pm_weekly_worksheet_packs WHERE user_id = ? ORDER BY week_number DESC',
      [userId]
    );

    const packs = rows.map((r) => ({
      ...r,
      worksheets: JSON.parse(r.worksheets_json || '[]')
    }));

    res.json({ success: true, packs });
  } catch (err) {
    console.error('Fetch weekly packs error:', err);
    res.status(500).json({ error: 'Failed to fetch weekly packs', details: err.message });
  }
});

// 8.2 Save or update weekly pack (Upsert)
app.post('/api/weekly-packs', async (req, res) => {
  const {
    id,
    userId,
    weekNumber,
    weekLabelTh,
    startDate,
    endDate,
    status,
    approvalStatus,
    approvedBy,
    worksheets,
    totalStarsEarned,
    completionPercentage
  } = req.body;

  if (!id || !userId || !weekNumber) {
    return res.status(400).json({ error: 'id, userId, and weekNumber are required' });
  }

  try {
    const worksheetsJson = JSON.stringify(worksheets || []);
    const sDate = startDate ? new Date(startDate) : new Date();
    const eDate = endDate ? new Date(endDate) : new Date(Date.now() + 7 * 86400000);

    await pool.query(
      `INSERT INTO pm_weekly_worksheet_packs
        (id, user_id, week_number, week_label_th, start_date, end_date, status, approval_status, approved_by, approved_at, worksheets_json, total_stars_earned, completion_percentage)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        week_label_th = VALUES(week_label_th),
        status = VALUES(status),
        approval_status = VALUES(approval_status),
        approved_by = VALUES(approved_by),
        approved_at = VALUES(approved_at),
        worksheets_json = VALUES(worksheets_json),
        total_stars_earned = VALUES(total_stars_earned),
        completion_percentage = VALUES(completion_percentage),
        updated_at = CURRENT_TIMESTAMP`,
      [
        id,
        userId,
        weekNumber,
        weekLabelTh || `สัปดาห์ที่ ${weekNumber}`,
        sDate,
        eDate,
        status || 'active',
        approvalStatus || 'auto_approved',
        approvedBy || null,
        approvalStatus === 'admin_approved' ? new Date() : null,
        worksheetsJson,
        totalStarsEarned || 0,
        completionPercentage || 0
      ]
    );

    res.json({ success: true, message: 'บันทึกชุดใบงานประจำสัปดาห์เรียบร้อยแล้ว' });
  } catch (err) {
    console.error('Save weekly pack error:', err);
    res.status(500).json({ error: 'Failed to save weekly pack', details: err.message });
  }
});

// 8.3 Admin approve weekly pack
app.post('/api/weekly-packs/:packId/approve', async (req, res) => {
  const { packId } = req.params;
  const { approvedBy } = req.body;

  try {
    await pool.query(
      `UPDATE pm_weekly_worksheet_packs
       SET approval_status = 'admin_approved', approved_by = ?, approved_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [approvedBy || 'Admin', packId]
    );

    res.json({ success: true, message: 'อนุมัติชุดใบงานประจำสัปดาห์เรียบร้อยแล้ว' });
  } catch (err) {
    console.error('Approve weekly pack error:', err);
    res.status(500).json({ error: 'Failed to approve weekly pack', details: err.message });
  }
});

// 8.4 Admin override worksheets inside weekly pack
app.post('/api/weekly-packs/:packId/override', async (req, res) => {
  const { packId } = req.params;
  const { worksheets, approvedBy } = req.body;

  try {
    const worksheetsJson = JSON.stringify(worksheets || []);
    await pool.query(
      `UPDATE pm_weekly_worksheet_packs
       SET worksheets_json = ?, approval_status = 'admin_approved', approved_by = ?, approved_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [worksheetsJson, approvedBy || 'Admin', packId]
    );

    res.json({ success: true, message: 'ปรับปรุงรายการใบงานประจำสัปดาห์เรียบร้อยแล้ว' });
  } catch (err) {
    console.error('Override weekly pack error:', err);
    res.status(500).json({ error: 'Failed to override weekly pack', details: err.message });
  }
});

// 9. IPST Bilingual Word Problem Archetypes API
// 9.1 Fetch word problem archetypes
app.get('/api/word-problems/archetypes', async (req, res) => {
  const { moduleId, gradeLevel } = req.query;

  try {
    let query = 'SELECT * FROM pm_word_problem_archetypes WHERE is_active = 1';
    const params = [];

    if (moduleId && moduleId !== 'all') {
      query += ' AND module_id = ?';
      params.push(moduleId);
    }
    if (gradeLevel) {
      query += ' AND grade_level = ?';
      params.push(Number(gradeLevel));
    }

    query += ' ORDER BY grade_level ASC, difficulty_level ASC';

    const [rows] = await pool.query(query, params);
    const archetypes = rows.map((r) => ({
      archetypeId: r.archetype_id,
      moduleId: r.module_id,
      gradeLevel: r.grade_level,
      difficultyLevel: r.difficulty_level,
      ipstIndicator: r.ipst_indicator,
      problemCategory: r.problem_category,
      storyTemplateTh: r.story_template_th,
      storyTemplateEn: r.story_template_en,
      questionTemplateTh: r.question_template_th,
      questionTemplateEn: r.question_template_en,
      unitTh: r.unit_th,
      unitEn: r.unit_en,
      numberSentenceTemplateTh: r.number_sentence_template_th,
      numberSentenceTemplateEn: r.number_sentence_template_en,
      variables: typeof r.variables_json === 'string' ? JSON.parse(r.variables_json) : r.variables_json,
      entityReplacements: typeof r.entity_replacements_json === 'string' ? JSON.parse(r.entity_replacements_json) : r.entity_replacements_json,
      barModelSpec: r.bar_model_spec_json ? (typeof r.bar_model_spec_json === 'string' ? JSON.parse(r.bar_model_spec_json) : r.bar_model_spec_json) : null,
      polyaGuidance: r.polya_guidance_json ? (typeof r.polya_guidance_json === 'string' ? JSON.parse(r.polya_guidance_json) : r.polya_guidance_json) : null
    }));

    res.json({ success: true, count: archetypes.length, archetypes });
  } catch (err) {
    console.error('Fetch word problem archetypes error:', err);
    res.status(500).json({ error: 'Failed to fetch word problem archetypes', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[PENSEI MATH SERVER] Running on http://localhost:${PORT}`);
  console.log(`[PENSEI MATH SERVER] Target DB: pensei_math_db (MySQL 3306)`);
});
