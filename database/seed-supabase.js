/**
 * Seed questions into Supabase.
 * Usage:
 *   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx node database/seed-supabase.js
 *
 * Uses the SERVICE ROLE KEY (not anon key) to bypass RLS for bulk inserts.
 * Find it in: Supabase Dashboard → Project Settings → API → service_role key
 */
import { createClient } from '@supabase/supabase-js';
import { mathGrade1, mathGrade2, mathGrade3, mathGrade4, mathGrade5, readingQuestions } from './seed.js';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function seed() {
  console.log('Deleting existing questions...');
  await supabase.from('questions').delete().gt('id', 0);

  const mathGenerators = [mathGrade1, mathGrade2, mathGrade3, mathGrade4, mathGrade5];
  let total = 0;

  for (let grade = 1; grade <= 5; grade++) {
    const mathQs = mathGenerators[grade - 1]().map(q => ({
      subject: 'math', grade, question_text: q.question_text,
      options: q.options, correct_answer: q.correct, explanation: q.explanation,
    }));
    const readQs = readingQuestions(grade).map(q => ({
      subject: 'reading', grade, question_text: q.question_text,
      options: q.options, correct_answer: q.correct, explanation: q.explanation,
    }));

    const allQs = [...mathQs, ...readQs];
    const { error } = await supabase.from('questions').insert(allQs);
    if (error) { console.error(`Grade ${grade} error:`, error.message); continue; }

    total += allQs.length;
    console.log(`Grade ${grade}: ${mathQs.length} math + ${readQs.length} reading inserted.`);
  }

  console.log(`\nDone! Total: ${total} questions seeded.`);
}

seed().catch(err => { console.error(err); process.exit(1); });
