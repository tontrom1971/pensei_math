-- Pensei Math: Smart & Dynamic Advance Problem Bank Migration
-- Compatible with MariaDB (XAMPP) and MySQL 8+ (Plesk)
-- STRICT ISOLATION: Run ONLY against `pensei_math_db`. NEVER touch `vocab_game`.

SET NAMES utf8mb4;

-- 1. Pattern Registry (15 Core Advance Math Patterns + Reserved Twin Blueprint)
CREATE TABLE IF NOT EXISTS pm_problem_patterns (
  pattern_id VARCHAR(64) PRIMARY KEY,
  category_th VARCHAR(128) NOT NULL,
  category_en VARCHAR(128) NOT NULL,
  description_th TEXT NULL,
  default_visual_type VARCHAR(64) NULL,
  step_blueprint_json LONGTEXT NOT NULL,
  twin_generator_blueprint_json LONGTEXT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Exam Sets (Classwork, Homework, Mock Exams)
CREATE TABLE IF NOT EXISTS pm_exam_sets (
  set_id VARCHAR(64) PRIMARY KEY,
  title_th VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NULL,
  source_institution VARCHAR(128) NOT NULL,
  curriculum_track ENUM('advance_math', 'olympiad', 'core_plus') DEFAULT 'advance_math',
  session_type ENUM('classwork', 'homework', 'mock_exam') DEFAULT 'classwork',
  session_number INT NULL,
  target_grade VARCHAR(64) DEFAULT 'ป.6 สอบเข้า ม.1',
  exam_date DATE NULL,
  recommended_minutes INT DEFAULT 60,
  version INT DEFAULT 1,
  is_published TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_track_published (curriculum_track, session_type, is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Advance Problems (Core Smart & Dynamic Problem Storage)
CREATE TABLE IF NOT EXISTS pm_advance_problems (
  id VARCHAR(96) PRIMARY KEY,
  set_id VARCHAR(64) NOT NULL,
  order_in_set INT NOT NULL,
  pattern_id VARCHAR(64) NOT NULL,
  sub_pattern VARCHAR(96) NULL,
  topic_th VARCHAR(191) NOT NULL,
  difficulty TINYINT NOT NULL DEFAULT 3,
  question_format ENUM('multiple_choice', 'visual_choice', 'numeric_input', 'fraction_input', 'text_input', 'statement_evaluation') DEFAULT 'multiple_choice',
  question_th TEXT NOT NULL,
  choices_json LONGTEXT NOT NULL,
  correct_choice_index INT NULL,
  numeric_expected_answer VARCHAR(64) NULL,
  variable_definitions_json LONGTEXT NOT NULL,
  visual_spec_json LONGTEXT NULL,
  spare_image_url VARCHAR(255) NULL,
  steps_algorithm_json LONGTEXT NOT NULL,
  common_trap_th TEXT NOT NULL,
  explanation_th TEXT NOT NULL,
  tags_json LONGTEXT NULL,
  mirror_problem_json LONGTEXT NULL,
  generator_template_json LONGTEXT NULL,
  source_pdf_ref VARCHAR(255) NULL,
  ai_ingestion_meta_json LONGTEXT NULL,
  math_standard_validated TINYINT(1) DEFAULT 1,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_adv_set FOREIGN KEY (set_id) REFERENCES pm_exam_sets(set_id) ON DELETE CASCADE,
  CONSTRAINT fk_adv_pattern FOREIGN KEY (pattern_id) REFERENCES pm_problem_patterns(pattern_id),
  INDEX idx_set_order (set_id, order_in_set),
  INDEX idx_pattern_diff (pattern_id, difficulty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Problem Assets (Spare Original PDF Crops & Visual Choice Diagrams)
CREATE TABLE IF NOT EXISTS pm_problem_assets (
  asset_id VARCHAR(96) PRIMARY KEY,
  problem_id VARCHAR(96) NOT NULL,
  choice_key VARCHAR(16) NULL,
  asset_role ENUM('primary', 'spare_original', 'choice_diagram') DEFAULT 'spare_original',
  file_path VARCHAR(255) NOT NULL,
  mime_type VARCHAR(64) DEFAULT 'image/png',
  width INT NULL,
  height INT NULL,
  source_pdf_page INT NULL,
  sha256 VARCHAR(64) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_asset_prob FOREIGN KEY (problem_id) REFERENCES pm_advance_problems(id) ON DELETE CASCADE,
  INDEX idx_prob_role (problem_id, asset_role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Student Attempts & Step Progress
CREATE TABLE IF NOT EXISTS pm_advance_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  problem_id VARCHAR(96) NOT NULL,
  is_mirror TINYINT(1) DEFAULT 0,
  selected_choice_index INT NULL,
  numeric_answer_entered VARCHAR(64) NULL,
  is_correct TINYINT(1) DEFAULT 0,
  step_progress_json LONGTEXT NULL,
  duration_seconds INT DEFAULT 0,
  attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_prob_mirror (user_id, problem_id, is_mirror),
  CONSTRAINT fk_attempt_prob FOREIGN KEY (problem_id) REFERENCES pm_advance_problems(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 15 Core Problem Patterns
INSERT INTO pm_problem_patterns (pattern_id, category_th, category_en, default_visual_type, step_blueprint_json) VALUES
('number_pattern_theory', 'อนุกรม แบบรูปไม่เชิงเส้น และผลบวกเลขโดด', 'Number Patterns & Digit Sums', 'formula_cards', '["formula_setup","equation_derivation"]'),
('factors_gcd_lcm', 'ห.ร.ม. ค.ร.น. และทฤษฎีจำนวน', 'GCD, LCM & Number Theory', 'lcm_gcd_diagram', '["formula_setup","equation_derivation","comparison_check"]'),
('continued_fraction', 'เศษส่วนต่อเนื่อง (เศษส่วนพวงองุ่น)', 'Continued Fractions', 'continued_fraction_ladder', '["fraction_inversion","equation_derivation","comparison_check"]'),
('diophantine_repeating_decimal', 'สมการเศษส่วนหน่วยและทศนิยมซ้ำ', 'Unit Fractions & Repeating Decimals', 'formula_cards', '["formula_setup","equation_derivation"]'),
('exponent_scientific', 'เลขยกกำลังและสัญกรณ์วิทยาศาสตร์', 'Exponents & Scientific Notation', 'formula_cards', '["formula_setup","equation_derivation"]'),
('custom_operator', 'ตัวดำเนินการสมมติพิเศษ', 'Custom Binary Operators', 'formula_cards', '["formula_setup","equation_substitution"]'),
('algebra_linear_nested', 'สมการเชิงเส้น วงเล็บซ้อน และระบบสมการ', 'Linear & Nested Algebra', 'equation_flow', '["formula_setup","equation_derivation","equation_substitution"]'),
('age_word_problem', 'โจทย์ปัญหาอายุข้ามช่วงเวลา', 'Age Word Problems', 'age_timeline', '["formula_setup","equation_substitution","equation_derivation"]'),
('ratio_rate_work', 'อัตราส่วน อัตราเร็ว แรงงานผกผัน และท่อน้ำ', 'Ratio, Rate & Work Problems', 'image_asset', '["formula_setup","unit_conversion","equation_derivation"]'),
('finance_percentage', 'ร้อยละ กำไรขาดทุน ดอกเบี้ย และผ่อนชำระ', 'Percentage & Finance', 'percentage_change_bars', '["formula_setup","equation_derivation"]'),
('combinatorics_probability', 'การนับ วิธีเรียงสับเปลี่ยน และความน่าจะเป็น', 'Combinatorics & Probability', 'slot_counting_diagram', '["formula_setup","equation_derivation"]'),
('logic_statements', 'ตรรกศาสตร์และการวิเคราะห์ข้อความ ก. ข. ค.', 'Logic & Statement Evaluation', 'geometry_2d_shape', '["comparison_check"]'),
('geometry_2d_angles_area', 'เรขาคณิต 2 มิติ มุม เส้นขนาน และพื้นที่แรเงา', '2D Geometry, Angles & Shaded Area', 'annulus_circle', '["geometry_decompose","formula_setup","equation_derivation"]'),
('geometry_3d_nets_volume', 'เรขาคณิต 3 มิติ รูปคลี่ ปริซึม และความจุ', '3D Geometry, Nets & Volume', 'prism_3d_euler', '["unit_conversion","geometry_decompose","equation_derivation"]'),
('statistics_charts', 'สถิติ แผนภูมิวงกลม กราฟ และค่ากลาง', 'Statistics & Charts', 'image_asset', '["formula_setup","equation_derivation"]')
ON DUPLICATE KEY UPDATE
  category_th = VALUES(category_th),
  category_en = VALUES(category_en),
  default_visual_type = VALUES(default_visual_type),
  step_blueprint_json = VALUES(step_blueprint_json);
