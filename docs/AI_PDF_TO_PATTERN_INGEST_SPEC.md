# AI PDF-to-Pattern Ingestion Specification

เอกสารนี้ใช้เป็น Prompt / Schema Blueprint สำหรับให้ AI แปลงไฟล์ PDF ข้อสอบคณิตศาสตร์ขั้นสูง (เช่น จุฬาภรณฯ, สสวท., TEDET) ให้เป็นไฟล์ **Pattern JSON Pack** เพื่อนำเข้าสู่ฐานข้อมูล MySQL (`pensei_math_db`) โดยอัตโนมัติ

## 1. กฎบังคับด้านคณิตศาสตร์ ([MATH_DISPLAY_STANDARD.md](file:///c:/pensei_math/docs/MATH_DISPLAY_STANDARD.md))
1. **ตัวแปรสมการ:** เริ่มใช้ $x, y, z$ เป็นหลัก และอธิบายความหมายทุกตัวใน `variableDefinitions`
2. **ห้ามใช้ `/` แทนเศษส่วน:** ในข้อความทั่วไปใช้ `a/b` ได้เมื่อให้ `UniversalMathText` แปลง หรือเขียน LaTeX `\frac{a}{b}` / `\cfrac{...}{...}` โดยตรงใน `formula`
3. **ห้ามใช้ `->` หรือ `>` แทนลำดับสมการ:** ให้ขึ้นบรรทัดใหม่ (`\n`) ทีละบรรทัด โดยหนึ่งบรรทัดสมการต้องมีเครื่องหมาย `=` **เพียง 1 ตัว** เพื่อให้จัดแนว `=` ตรงกันในแนวดิ่ง
4. **การแทนค่า:** แยกคำอธิบายการแทนค่าไว้บรรทัดเฉพาะขึ้นต้นด้วย `[แทนค่า] ...` เสมอ ห้ามเขียนปนในบรรทัดเดียวกับสมการ

## 2. รูปแบบ `patternId` มาตรฐาน (15 กลุ่ม)
`number_pattern_theory`, `factors_gcd_lcm`, `continued_fraction`, `diophantine_repeating_decimal`, `exponent_scientific`, `custom_operator`, `algebra_linear_nested`, `age_word_problem`, `ratio_rate_work`, `finance_percentage`, `combinatorics_probability`, `logic_statements`, `geometry_2d_angles_area`, `geometry_3d_nets_volume`, `statistics_charts`

## 3. รูปแบบคำถาม (`questionFormat`)
- `multiple_choice`: ปรนัย 4 ตัวเลือก (`choices` + `correctChoiceIndex`)
- `visual_choice`: ตัวเลือกเป็นรูปภาพ/SVG (`choices[i].visualSpec` + `correctChoiceIndex`)
- `numeric_input` / `fraction_input` / `text_input`: อัตนัยไม่มีตัวเลือก (`choices: []`, `numericExpectedAnswer: "..."`)
- `statement_evaluation`: วิเคราะห์ข้อความ ก. ข. ค.

## 4. ขั้นตอนนำเข้าบน Local & สร้าง Patch ขึ้น Plesk
1. สกัดภาพจริงจาก PDF (เก็บ Spare):
   ```bash
   python server/scripts/extract_pdf_diagrams.py "<path/to/exam.pdf>" "<setId>" <startPage> <endPage>
   ```
2. ให้ AI แปลงข้อสอบเป็นไฟล์ `<setId>.pack.json` ตาม Schema แล้วรันนำเข้า MySQL บน Local:
   ```bash
   node server/scripts/ingest_exam_pack.js src/data/examPacks/<setId>.pack.json
   ```
3. สร้างไฟล์ SQL Patch สำหรับอัปเดตขึ้น Plesk Web Hosting:
   ```bash
   node server/scripts/export_sql_patch.js <setId>
   ```
