// Checks every web/public/tests/*/test.toml. Exit code 1 and a list of mistakes when something is wrong.
import { checkMath } from '../web/plugins/check-math.js';
import { readTests } from '../web/plugins/read-tests.js';
const { tests, errors } = readTests('web/public/tests');
errors.push(...checkMath(tests));
for (const t of Object.values(tests)) console.log(`${t.slug}: ${t.questions.length} questions`);
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('OK');
