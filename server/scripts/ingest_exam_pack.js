const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { upsertExamPackBundle } = require('../routes/advanceProblemRoutes');

async function main() {
  const argPath = process.argv[2] || path.join(__dirname, '..', '..', 'src', 'data', 'examPacks', 'pcshs_2569_nov25.pack.json');
  const absPath = path.resolve(argPath);
  if (!fs.existsSync(absPath)) {
    console.error(`[INGEST] File not found: ${absPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(absPath, 'utf8');
  const bundle = JSON.parse(raw);

  try {
    const res = await upsertExamPackBundle(bundle);
    console.log(`[INGEST SUCCESS] Set "${res.setId}" ingested (${res.problemCount} problems) into pensei_math_db.`);
    process.exit(0);
  } catch (err) {
    console.error('[INGEST FAILED]:', err.validationErrors || err.message);
    process.exit(1);
  }
}

main();
