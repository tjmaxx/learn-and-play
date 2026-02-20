// Seed script: generates 1000+ grade-appropriate questions for Math and Reading
// Run with: node database/seed.js

import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  database: 'kids_learn_play',
  host: 'localhost',
  port: 5432,
});

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeMCOptions(correct, distractors) {
  const options = shuffle([correct, ...distractors.slice(0, 3)]);
  return { options, correct };
}

// ============================================================
// MATH QUESTION GENERATORS (Challenging, grade-appropriate)
// ============================================================

function mathGrade1() {
  const questions = [];
  // Addition with sums up to 20 (harder: crossing 10)
  for (let a = 5; a <= 12; a++) {
    for (let b = 3; b <= 12; b++) {
      if (a + b <= 20 && a + b > 10) {
        const ans = a + b;
        questions.push({
          question_text: `What is ${a} + ${b}?`,
          ...makeMCOptions(String(ans), [String(ans - 1), String(ans + 2), String(ans - 2)]),
          explanation: `${a} + ${b} = ${ans}. You can make a 10 first: ${a} + ${10 - a} = 10, then add ${b - (10 - a)} more!`
        });
      }
    }
  }
  // Subtraction from numbers up to 20
  for (let a = 11; a <= 20; a++) {
    for (let b = 3; b <= a - 2; b++) {
      if (a - b >= 2 && a - b <= 15) {
        const ans = a - b;
        questions.push({
          question_text: `What is ${a} - ${b}?`,
          ...makeMCOptions(String(ans), [String(ans + 1), String(ans - 1), String(ans + 2)]),
          explanation: `${a} - ${b} = ${ans}. Count back ${b} from ${a}!`
        });
      }
    }
  }
  // Missing number: ___ + b = c
  for (let i = 0; i < 20; i++) {
    const a = Math.floor(Math.random() * 8) + 3;
    const b = Math.floor(Math.random() * 8) + 3;
    const c = a + b;
    questions.push({
      question_text: `What number goes in the blank? ___ + ${b} = ${c}`,
      ...makeMCOptions(String(a), [String(a + 1), String(a - 1), String(b)]),
      explanation: `${a} + ${b} = ${c}. To find the blank, think: ${c} - ${b} = ${a}!`
    });
  }
  // Word problems
  const g1Word = [
    { q: 'Tom has 8 apples. He gets 7 more. How many does he have now?', a: '15', d: ['14', '16', '13'], e: '8 + 7 = 15 apples!' },
    { q: 'There are 16 birds on a fence. 9 fly away. How many are left?', a: '7', d: ['6', '8', '5'], e: '16 - 9 = 7 birds are left!' },
    { q: 'Sara has 5 red crayons and 9 blue crayons. How many crayons in all?', a: '14', d: ['13', '15', '12'], e: '5 + 9 = 14 crayons!' },
    { q: 'A bus has 12 people. 5 get off. How many are still on the bus?', a: '7', d: ['6', '8', '5'], e: '12 - 5 = 7 people still on the bus!' },
    { q: 'You have 6 stickers. Your friend gives you 8 more. How many do you have?', a: '14', d: ['12', '15', '13'], e: '6 + 8 = 14 stickers!' },
  ];
  g1Word.forEach(w => {
    questions.push({ question_text: w.q, ...makeMCOptions(w.a, w.d), explanation: w.e });
  });
  return questions.slice(0, 120);
}

function mathGrade2() {
  const questions = [];
  // Addition with regrouping (sums 50-200)
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(Math.random() * 80) + 30;
    const b = Math.floor(Math.random() * 80) + 30;
    const ans = a + b;
    questions.push({
      question_text: `What is ${a} + ${b}?`,
      ...makeMCOptions(String(ans), [String(ans + 10), String(ans - 10), String(ans + 1)]),
      explanation: `${a} + ${b} = ${ans}. Add the ones first, then the tens. Remember to regroup if ones add up to more than 9!`
    });
  }
  // Subtraction with regrouping
  for (let i = 0; i < 35; i++) {
    const a = Math.floor(Math.random() * 60) + 50;
    const b = Math.floor(Math.random() * 40) + 15;
    const ans = a - b;
    questions.push({
      question_text: `What is ${a} - ${b}?`,
      ...makeMCOptions(String(ans), [String(ans + 1), String(ans - 1), String(ans + 10)]),
      explanation: `${a} - ${b} = ${ans}. You may need to borrow from the tens column!`
    });
  }
  // Multiplication facts (up to 6x6)
  for (let a = 2; a <= 6; a++) {
    for (let b = 2; b <= 6; b++) {
      const ans = a * b;
      questions.push({
        question_text: `What is ${a} x ${b}?`,
        ...makeMCOptions(String(ans), [String(ans + a), String(ans - b), String(ans + b)]),
        explanation: `${a} x ${b} = ${ans}. Think of ${b} groups with ${a} in each group!`
      });
    }
  }
  // Two-step problems
  const g2Word = [
    { q: 'You have 45 stickers. You give away 18, then find 7 more. How many do you have?', a: '34', d: ['30', '38', '32'], e: '45 - 18 = 27, then 27 + 7 = 34!' },
    { q: 'There are 3 bags with 6 apples each. How many apples in all?', a: '18', d: ['15', '21', '9'], e: '3 x 6 = 18 apples!' },
    { q: 'A book has 86 pages. You read 29 pages. How many are left?', a: '57', d: ['55', '59', '63'], e: '86 - 29 = 57 pages left!' },
    { q: 'There are 4 rows of desks with 5 desks in each row. How many desks?', a: '20', d: ['18', '22', '9'], e: '4 x 5 = 20 desks!' },
    { q: 'You earn 25 cents on Monday and 38 cents on Tuesday. How many cents total?', a: '63', d: ['53', '73', '61'], e: '25 + 38 = 63 cents!' },
  ];
  g2Word.forEach(w => {
    questions.push({ question_text: w.q, ...makeMCOptions(w.a, w.d), explanation: w.e });
  });
  return questions.slice(0, 120);
}

function mathGrade3() {
  const questions = [];
  // Multiplication 6-12 tables
  for (let a = 6; a <= 12; a++) {
    for (let b = 3; b <= 12; b++) {
      const ans = a * b;
      questions.push({
        question_text: `What is ${a} x ${b}?`,
        ...makeMCOptions(String(ans), [String(ans + a), String(ans - b), String(ans + b)]),
        explanation: `${a} x ${b} = ${ans}. Break it down: ${a} x ${Math.floor(b/2)} = ${a*Math.floor(b/2)}, then double if needed!`
      });
    }
  }
  // Division with remainders
  for (let i = 0; i < 20; i++) {
    const divisor = Math.floor(Math.random() * 7) + 3;
    const quotient = Math.floor(Math.random() * 8) + 3;
    const remainder = Math.floor(Math.random() * (divisor - 1)) + 1;
    const dividend = divisor * quotient + remainder;
    questions.push({
      question_text: `What is ${dividend} ÷ ${divisor}? (Write as quotient R remainder)`,
      ...makeMCOptions(`${quotient} R${remainder}`, [`${quotient + 1} R${remainder}`, `${quotient} R${remainder + 1}`, `${quotient - 1} R${remainder}`]),
      explanation: `${dividend} ÷ ${divisor} = ${quotient} remainder ${remainder}. Because ${divisor} x ${quotient} = ${divisor * quotient}, and ${dividend} - ${divisor * quotient} = ${remainder}!`
    });
  }
  // Fraction comparisons and operations
  const fracQs = [
    { q: 'Which is greater: 3/4 or 2/3?', a: '3/4', d: ['2/3', 'They are equal', '1/2'], e: '3/4 = 0.75 and 2/3 ≈ 0.67, so 3/4 is greater!' },
    { q: 'What is 2/5 + 2/5?', a: '4/5', d: ['2/5', '4/10', '2/10'], e: 'Same denominator: 2 + 2 = 4, so the answer is 4/5!' },
    { q: 'What is 5/6 - 2/6?', a: '3/6 or 1/2', d: ['3/12', '7/6', '2/6'], e: '5 - 2 = 3, so 5/6 - 2/6 = 3/6 = 1/2!' },
    { q: 'What is 1/3 of 24?', a: '8', d: ['6', '12', '3'], e: '24 ÷ 3 = 8!' },
    { q: 'What is 2/3 of 15?', a: '10', d: ['5', '12', '9'], e: '15 ÷ 3 = 5, then 5 x 2 = 10!' },
    { q: 'What is 3/4 of 20?', a: '15', d: ['10', '12', '16'], e: '20 ÷ 4 = 5, then 5 x 3 = 15!' },
    { q: 'Which fraction is equivalent to 2/4?', a: '1/2', d: ['2/3', '3/4', '1/4'], e: '2/4 simplifies to 1/2 (divide top and bottom by 2)!' },
    { q: 'Put in order from least to greatest: 1/2, 1/4, 3/4', a: '1/4, 1/2, 3/4', d: ['1/2, 1/4, 3/4', '3/4, 1/2, 1/4', '1/4, 3/4, 1/2'], e: '1/4 = 0.25, 1/2 = 0.5, 3/4 = 0.75!' },
  ];
  fracQs.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  // Multi-step word problems
  const g3Word = [
    { q: 'A farmer has 7 rows of 8 apple trees. He plants 6 more trees. How many total?', a: '62', d: ['56', '64', '54'], e: '7 x 8 = 56, then 56 + 6 = 62 trees!' },
    { q: '96 students are split into 8 equal teams. How many on each team?', a: '12', d: ['11', '10', '14'], e: '96 ÷ 8 = 12 students per team!' },
    { q: 'A movie is 115 minutes long. You have watched 48 minutes. How many minutes are left?', a: '67', d: ['63', '72', '57'], e: '115 - 48 = 67 minutes left!' },
  ];
  g3Word.forEach(w => {
    questions.push({ question_text: w.q, ...makeMCOptions(w.a, w.d), explanation: w.e });
  });
  return questions.slice(0, 120);
}

function mathGrade4() {
  const questions = [];
  // Multi-digit multiplication (2-digit x 2-digit)
  for (let i = 0; i < 35; i++) {
    const a = Math.floor(Math.random() * 40) + 12;
    const b = Math.floor(Math.random() * 20) + 12;
    const ans = a * b;
    questions.push({
      question_text: `What is ${a} x ${b}?`,
      ...makeMCOptions(String(ans), [String(ans + b), String(ans - a), String(ans + 10)]),
      explanation: `${a} x ${b} = ${ans}. Use the standard algorithm: multiply by ones, then tens, then add!`
    });
  }
  // Long division (3-digit ÷ 1-digit)
  for (let i = 0; i < 28; i++) {
    const b = Math.floor(Math.random() * 7) + 3;
    const quotient = Math.floor(Math.random() * 80) + 20;
    const a = b * quotient;
    questions.push({
      question_text: `What is ${a} ÷ ${b}?`,
      ...makeMCOptions(String(quotient), [String(quotient + 2), String(quotient - 3), String(quotient + 10)]),
      explanation: `${a} ÷ ${b} = ${quotient}. Divide each digit group by ${b}!`
    });
  }
  // Fraction operations (different denominators)
  const fracOps = [
    { q: 'What is 1/3 + 1/4?', a: '7/12', d: ['2/7', '1/7', '5/12'], e: 'LCD is 12: 4/12 + 3/12 = 7/12!' },
    { q: 'What is 1/2 + 1/6?', a: '4/6 or 2/3', d: ['2/8', '1/3', '3/6'], e: 'LCD is 6: 3/6 + 1/6 = 4/6 = 2/3!' },
    { q: 'What is 3/4 - 1/3?', a: '5/12', d: ['2/1', '1/4', '7/12'], e: 'LCD is 12: 9/12 - 4/12 = 5/12!' },
    { q: 'What is 2/3 + 1/4?', a: '11/12', d: ['3/7', '3/12', '8/12'], e: 'LCD is 12: 8/12 + 3/12 = 11/12!' },
    { q: 'What is 5/6 - 1/2?', a: '2/6 or 1/3', d: ['4/4', '3/6', '4/6'], e: 'LCD is 6: 5/6 - 3/6 = 2/6 = 1/3!' },
    { q: 'What is 2/5 + 3/10?', a: '7/10', d: ['5/15', '5/10', '1/2'], e: 'LCD is 10: 4/10 + 3/10 = 7/10!' },
    { q: 'What is 3/8 + 1/4?', a: '5/8', d: ['4/12', '4/8', '3/8'], e: 'LCD is 8: 3/8 + 2/8 = 5/8!' },
    { q: 'Convert 7/4 to a mixed number.', a: '1 3/4', d: ['1 1/4', '2 1/4', '1 2/4'], e: '7 ÷ 4 = 1 remainder 3, so 1 3/4!' },
  ];
  fracOps.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  // Decimal operations
  for (let i = 0; i < 20; i++) {
    const a = Math.round((Math.random() * 50 + 10) * 100) / 100;
    const b = Math.round((Math.random() * 30 + 5) * 100) / 100;
    const ans = Math.round((a + b) * 100) / 100;
    questions.push({
      question_text: `What is ${a.toFixed(2)} + ${b.toFixed(2)}?`,
      ...makeMCOptions(ans.toFixed(2), [(ans + 0.1).toFixed(2), (ans - 0.01).toFixed(2), (ans + 1).toFixed(2)]),
      explanation: `${a.toFixed(2)} + ${b.toFixed(2)} = ${ans.toFixed(2)}. Line up the decimals and add column by column!`
    });
  }
  // Order of operations
  const orderOps = [
    { q: 'What is 3 + 4 x 2?', a: '11', d: ['14', '10', '12'], e: 'Multiply first: 4 x 2 = 8, then 3 + 8 = 11!' },
    { q: 'What is 20 - 3 x 5?', a: '5', d: ['85', '10', '15'], e: 'Multiply first: 3 x 5 = 15, then 20 - 15 = 5!' },
    { q: 'What is (6 + 4) x 3?', a: '30', d: ['18', '22', '24'], e: 'Parentheses first: 6 + 4 = 10, then 10 x 3 = 30!' },
    { q: 'What is 12 ÷ 4 + 5 x 2?', a: '13', d: ['14', '11', '8'], e: 'Division and multiplication first: 3 + 10 = 13!' },
    { q: 'What is 2 x (8 - 3) + 4?', a: '14', d: ['16', '12', '22'], e: 'Parentheses: 8-3=5, then 2x5=10, then 10+4=14!' },
    { q: 'What is 5 + 3² (5 plus 3 squared)?', a: '14', d: ['64', '19', '11'], e: 'Exponent first: 3² = 9, then 5 + 9 = 14!' },
    { q: 'What is 24 ÷ (2 x 4)?', a: '3', d: ['12', '6', '48'], e: 'Parentheses first: 2 x 4 = 8, then 24 ÷ 8 = 3!' },
  ];
  orderOps.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  // Word problems
  const g4Word = [
    { q: 'A store sells 24 boxes of pencils. Each box has 12 pencils. How many pencils in all?', a: '288', d: ['268', '298', '312'], e: '24 x 12 = 288 pencils!' },
    { q: '756 students are divided equally into 9 classrooms. How many students per class?', a: '84', d: ['82', '86', '78'], e: '756 ÷ 9 = 84 students!' },
    { q: 'A baker makes 15 cakes each day for 23 days. How many cakes total?', a: '345', d: ['335', '350', '325'], e: '15 x 23 = 345 cakes!' },
  ];
  g4Word.forEach(w => {
    questions.push({ question_text: w.q, ...makeMCOptions(w.a, w.d), explanation: w.e });
  });
  return questions.slice(0, 120);
}

function mathGrade5() {
  const questions = [];
  // Fraction multiplication
  for (let i = 0; i < 25; i++) {
    const n1 = Math.floor(Math.random() * 5) + 1;
    const d1 = Math.floor(Math.random() * 5) + 2;
    const n2 = Math.floor(Math.random() * 4) + 1;
    const d2 = Math.floor(Math.random() * 5) + 2;
    const ansN = n1 * n2;
    const ansD = d1 * d2;
    questions.push({
      question_text: `What is ${n1}/${d1} x ${n2}/${d2}?`,
      ...makeMCOptions(`${ansN}/${ansD}`, [`${ansN + 1}/${ansD}`, `${n1}/${ansD}`, `${ansN}/${ansD + 1}`]),
      explanation: `Multiply numerators: ${n1} x ${n2} = ${ansN}. Multiply denominators: ${d1} x ${d2} = ${ansD}. Answer: ${ansN}/${ansD}!`
    });
  }
  // Fraction division
  for (let i = 0; i < 20; i++) {
    const n1 = Math.floor(Math.random() * 4) + 2;
    const d1 = Math.floor(Math.random() * 4) + 3;
    const n2 = Math.floor(Math.random() * 3) + 1;
    const d2 = Math.floor(Math.random() * 4) + 2;
    const ansN = n1 * d2;
    const ansD = d1 * n2;
    questions.push({
      question_text: `What is ${n1}/${d1} ÷ ${n2}/${d2}?`,
      ...makeMCOptions(`${ansN}/${ansD}`, [`${n1 * n2}/${d1 * d2}`, `${ansN + 1}/${ansD}`, `${d1}/${n1}`]),
      explanation: `Keep-Change-Flip: ${n1}/${d1} x ${d2}/${n2} = ${ansN}/${ansD}!`
    });
  }
  // Decimal x Decimal
  for (let i = 0; i < 25; i++) {
    const a = Math.round((Math.random() * 9 + 1) * 10) / 10;
    const b = Math.round((Math.random() * 9 + 1) * 10) / 10;
    const ans = Math.round(a * b * 100) / 100;
    questions.push({
      question_text: `What is ${a.toFixed(1)} x ${b.toFixed(1)}?`,
      ...makeMCOptions(ans.toFixed(2), [(ans + 0.5).toFixed(2), (ans - 0.3).toFixed(2), (a + b).toFixed(2)]),
      explanation: `${a.toFixed(1)} x ${b.toFixed(1)} = ${ans.toFixed(2)}. Multiply ignoring decimals, then count decimal places!`
    });
  }
  // Order of operations (complex)
  const orderOps = [
    { q: 'What is 4 x (6 + 3) - 12 ÷ 4?', a: '33', d: ['36', '30', '27'], e: 'Parentheses: 9. Then 4x9=36, 12÷4=3. Finally 36-3=33!' },
    { q: 'What is 2³ + 5 x 3?', a: '23', d: ['39', '19', '21'], e: '2³=8, 5x3=15, then 8+15=23!' },
    { q: 'What is (15 - 7) x (3 + 2)?', a: '40', d: ['35', '45', '50'], e: '(15-7)=8, (3+2)=5, then 8x5=40!' },
    { q: 'What is 100 - 4² x 5?', a: '20', d: ['480', '80', '0'], e: '4²=16, 16x5=80, then 100-80=20!' },
    { q: 'What is 3 x 4² + 2?', a: '50', d: ['146', '48', '38'], e: '4²=16, 3x16=48, then 48+2=50!' },
    { q: 'What is 60 ÷ (3 x 4) + 7?', a: '12', d: ['27', '10', '87'], e: '3x4=12, 60÷12=5, then 5+7=12!' },
  ];
  orderOps.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  // Percentages (harder)
  const percQs = [
    { q: 'What is 15% of 240?', a: '36', d: ['24', '40', '30'], e: '10% of 240 = 24, 5% = 12, so 15% = 36!' },
    { q: 'A $80 jacket is 25% off. What is the sale price?', a: '$60', d: ['$55', '$65', '$70'], e: '25% of 80 = 20 off. $80 - $20 = $60!' },
    { q: 'You scored 45 out of 60. What percentage is that?', a: '75%', d: ['80%', '70%', '65%'], e: '45 ÷ 60 = 0.75 = 75%!' },
    { q: 'A town of 8000 grows by 5%. What is the new population?', a: '8400', d: ['8050', '8500', '8005'], e: '5% of 8000 = 400. 8000 + 400 = 8400!' },
    { q: 'If tax is 8%, what is the total cost of a $50 item?', a: '$54', d: ['$58', '$52', '$56'], e: '8% of 50 = 4. $50 + $4 = $54!' },
    { q: 'What is 120% of 50?', a: '60', d: ['55', '70', '50'], e: '100% of 50=50, 20% of 50=10, so 120%=60!' },
  ];
  percQs.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  // Word problems (multi-step, challenging)
  const g5Word = [
    { q: 'A recipe needs 2/3 cup of sugar. You want to make 4 batches. How much sugar total?', a: '8/3 or 2 2/3 cups', d: ['6/3 cups', '8/7 cups', '4/3 cups'], e: '2/3 x 4 = 8/3 = 2 2/3 cups!' },
    { q: 'A car travels 55 mph for 2.5 hours. How far does it go?', a: '137.5 miles', d: ['127.5', '140', '110'], e: '55 x 2.5 = 137.5 miles!' },
    { q: 'A pool fills at 3.5 gallons/minute. How many gallons in 45 minutes?', a: '157.5', d: ['150', '160', '145'], e: '3.5 x 45 = 157.5 gallons!' },
    { q: 'There are 360 students. 2/5 play sports and 1/3 of those play soccer. How many play soccer?', a: '48', d: ['72', '120', '60'], e: '2/5 of 360 = 144 play sports. 1/3 of 144 = 48 play soccer!' },
    { q: 'A triangle has angles of 65° and 48°. What is the third angle?', a: '67°', d: ['70°', '57°', '77°'], e: 'Angles in a triangle add to 180°. 180 - 65 - 48 = 67°!' },
    { q: 'A box is 12cm x 8cm x 5cm. What is its volume?', a: '480 cubic cm', d: ['500', '420', '520'], e: 'Volume = 12 x 8 x 5 = 480 cubic cm!' },
    { q: 'You buy 3 items at $4.75, $8.50, and $6.25. How much total?', a: '$19.50', d: ['$18.50', '$20.50', '$19.00'], e: '$4.75 + $8.50 + $6.25 = $19.50!' },
    { q: 'A garden is 15m long. You use 2/5 for vegetables and 1/3 for flowers. How many meters are left?', a: '4m', d: ['5m', '3m', '6m'], e: '2/5 of 15=6m, 1/3 of 15=5m. 15-6-5=4m left!' },
  ];
  g5Word.forEach(w => {
    questions.push({ question_text: w.q, ...makeMCOptions(w.a, w.d), explanation: w.e });
  });
  // Coordinate geometry & extra
  const coordQs = [
    { q: 'Point A is at (3, 2) and Point B is at (7, 2). What is the distance between them?', a: '4 units', d: ['5 units', '3 units', '10 units'], e: 'Same y-coordinate, so distance = |7-3| = 4 units!' },
    { q: 'Which quadrant is the point (-3, 5) in?', a: 'Quadrant II', d: ['Quadrant I', 'Quadrant III', 'Quadrant IV'], e: 'Negative x, positive y = Quadrant II!' },
    { q: 'Point (4, -2) is in which quadrant?', a: 'Quadrant IV', d: ['Quadrant I', 'Quadrant II', 'Quadrant III'], e: 'Positive x, negative y = Quadrant IV!' },
    { q: 'What is the perimeter of a rectangle with length 14.5 cm and width 8 cm?', a: '45 cm', d: ['22.5 cm', '116 cm', '40 cm'], e: 'Perimeter = 2(14.5 + 8) = 2(22.5) = 45 cm!' },
    { q: 'A cylinder-shaped can has a radius of 5 cm. What is the area of its circular base? (use π ≈ 3.14)', a: '78.5 sq cm', d: ['31.4 sq cm', '50 sq cm', '157 sq cm'], e: 'Area = π × r² = 3.14 × 25 = 78.5 sq cm!' },
    { q: 'What is the mean (average) of 12, 18, 22, and 8?', a: '15', d: ['12', '18', '20'], e: '(12+18+22+8) ÷ 4 = 60 ÷ 4 = 15!' },
    { q: 'Find the median of: 3, 7, 9, 11, 15', a: '9', d: ['7', '11', '8'], e: 'The middle value in the sorted list is 9!' },
    { q: 'A cube has edges of 6 cm. What is its volume?', a: '216 cubic cm', d: ['36', '180', '252'], e: 'Volume = 6 × 6 × 6 = 216 cubic cm!' },
    { q: 'What is 5/8 as a decimal?', a: '0.625', d: ['0.58', '0.85', '0.375'], e: '5 ÷ 8 = 0.625!' },
    { q: 'Simplify: 12/18', a: '2/3', d: ['3/4', '6/9', '4/6'], e: 'Divide both by 6: 12÷6=2, 18÷6=3. Answer: 2/3!' },
  ];
  coordQs.forEach(f => {
    questions.push({ question_text: f.q, ...makeMCOptions(f.a, f.d), explanation: f.e });
  });
  return questions.slice(0, 130);
}

// ============================================================
// READING QUESTION GENERATORS
// ============================================================

const vocabByGrade = {
  1: [
    { word: 'big', def: 'large in size', wrong: ['small', 'fast', 'cold'] },
    { word: 'run', def: 'move fast on your feet', wrong: ['sit', 'sleep', 'eat'] },
    { word: 'happy', def: 'feeling glad and joyful', wrong: ['sad', 'angry', 'tired'] },
    { word: 'cold', def: 'low temperature', wrong: ['hot', 'wet', 'dark'] },
    { word: 'jump', def: 'push off the ground into the air', wrong: ['sit', 'crawl', 'sleep'] },
    { word: 'fast', def: 'moving quickly', wrong: ['slow', 'still', 'heavy'] },
    { word: 'soft', def: 'not hard, gentle to touch', wrong: ['rough', 'loud', 'bright'] },
    { word: 'tall', def: 'high up, not short', wrong: ['short', 'wide', 'thin'] },
    { word: 'wet', def: 'covered with water', wrong: ['dry', 'hot', 'clean'] },
    { word: 'new', def: 'just made, not old', wrong: ['old', 'broken', 'dirty'] },
    { word: 'stop', def: 'not moving anymore', wrong: ['go', 'run', 'fly'] },
    { word: 'look', def: 'use your eyes to see', wrong: ['listen', 'smell', 'taste'] },
    { word: 'help', def: 'make things easier for someone', wrong: ['hurt', 'hide', 'break'] },
    { word: 'good', def: 'nice and well done', wrong: ['bad', 'ugly', 'mean'] },
    { word: 'little', def: 'small in size', wrong: ['big', 'tall', 'heavy'] },
    { word: 'come', def: 'move toward something', wrong: ['go', 'stay', 'hide'] },
    { word: 'play', def: 'have fun doing activities', wrong: ['work', 'sleep', 'cry'] },
    { word: 'eat', def: 'put food in your mouth and chew', wrong: ['drink', 'throw', 'cook'] },
    { word: 'day', def: 'when the sun is out', wrong: ['night', 'week', 'year'] },
    { word: 'home', def: 'the place where you live', wrong: ['school', 'store', 'park'] },
    { word: 'hot', def: 'very warm temperature', wrong: ['cold', 'dark', 'slow'] },
    { word: 'up', def: 'toward the sky', wrong: ['down', 'left', 'back'] },
    { word: 'old', def: 'not new, been around a long time', wrong: ['new', 'fast', 'loud'] },
    { word: 'open', def: 'not closed', wrong: ['shut', 'locked', 'broken'] },
    { word: 'sit', def: 'rest on a chair or ground', wrong: ['stand', 'jump', 'fly'] },
    { word: 'walk', def: 'move on your feet slowly', wrong: ['drive', 'swim', 'fly'] },
    { word: 'dark', def: 'no light, hard to see', wrong: ['bright', 'loud', 'fast'] },
    { word: 'sad', def: 'feeling unhappy', wrong: ['happy', 'fast', 'tall'] },
    { word: 'slow', def: 'not moving fast', wrong: ['quick', 'loud', 'heavy'] },
    { word: 'cry', def: 'tears from your eyes when upset', wrong: ['laugh', 'sing', 'sleep'] },
    { word: 'sleep', def: 'close eyes and rest at night', wrong: ['run', 'eat', 'talk'] },
    { word: 'give', def: 'hand something to another person', wrong: ['take', 'break', 'hide'] },
    { word: 'clean', def: 'not dirty', wrong: ['messy', 'loud', 'slow'] },
    { word: 'loud', def: 'making a lot of noise', wrong: ['quiet', 'small', 'cold'] },
  ],
  2: [
    { word: 'brave', def: 'not afraid, courageous', wrong: ['scared', 'lazy', 'quiet'] },
    { word: 'discover', def: 'find something new', wrong: ['lose', 'hide', 'forget'] },
    { word: 'enormous', def: 'very very big', wrong: ['tiny', 'medium', 'narrow'] },
    { word: 'gentle', def: 'soft and careful', wrong: ['rough', 'loud', 'fast'] },
    { word: 'imagine', def: 'make a picture in your mind', wrong: ['forget', 'see', 'hear'] },
    { word: 'journey', def: 'a long trip', wrong: ['stop', 'rest', 'home'] },
    { word: 'kind', def: 'nice and caring to others', wrong: ['mean', 'angry', 'selfish'] },
    { word: 'listen', def: 'pay attention to sounds', wrong: ['talk', 'yell', 'ignore'] },
    { word: 'mistake', def: 'something done wrong', wrong: ['success', 'prize', 'answer'] },
    { word: 'nature', def: 'plants, animals, and outdoors', wrong: ['city', 'building', 'machine'] },
    { word: 'ocean', def: 'a very large body of salt water', wrong: ['pond', 'puddle', 'river'] },
    { word: 'protect', def: 'keep safe from harm', wrong: ['hurt', 'break', 'attack'] },
    { word: 'quiet', def: 'making little or no noise', wrong: ['loud', 'fast', 'bright'] },
    { word: 'repeat', def: 'do or say again', wrong: ['stop', 'forget', 'change'] },
    { word: 'special', def: 'different and important', wrong: ['normal', 'boring', 'common'] },
    { word: 'together', def: 'with each other', wrong: ['alone', 'apart', 'away'] },
    { word: 'unusual', def: 'not normal or common', wrong: ['regular', 'boring', 'simple'] },
    { word: 'wonder', def: 'think about with curiosity', wrong: ['know', 'forget', 'ignore'] },
    { word: 'excited', def: 'very happy and eager', wrong: ['bored', 'tired', 'sad'] },
    { word: 'difficult', def: 'hard to do', wrong: ['easy', 'fun', 'quick'] },
    { word: 'beautiful', def: 'very pretty to look at', wrong: ['ugly', 'plain', 'dark'] },
    { word: 'careful', def: 'paying close attention', wrong: ['careless', 'fast', 'loud'] },
    { word: 'climb', def: 'go up something high', wrong: ['fall', 'sit', 'sleep'] },
    { word: 'lonely', def: 'feeling alone and sad', wrong: ['happy', 'busy', 'full'] },
    { word: 'problem', def: 'something to figure out', wrong: ['answer', 'gift', 'toy'] },
    { word: 'finally', def: 'at last, after a long time', wrong: ['first', 'never', 'quickly'] },
    { word: 'honest', def: 'telling the truth', wrong: ['lying', 'mean', 'shy'] },
    { word: 'borrow', def: 'use something and give it back', wrong: ['steal', 'break', 'buy'] },
    { word: 'healthy', def: 'not sick, feeling well', wrong: ['ill', 'tired', 'weak'] },
    { word: 'collect', def: 'gather things together', wrong: ['throw', 'break', 'lose'] },
    { word: 'predict', def: 'guess what will happen', wrong: ['remember', 'forget', 'see'] },
    { word: 'afraid', def: 'feeling scared', wrong: ['brave', 'happy', 'calm'] },
    { word: 'stretch', def: 'reach out and extend', wrong: ['shrink', 'curl', 'hide'] },
    { word: 'answer', def: 'reply to a question', wrong: ['ask', 'forget', 'hide'] },
  ],
  3: [
    { word: 'ancient', def: 'very very old, from long ago', wrong: ['new', 'modern', 'recent'] },
    { word: 'brilliant', def: 'very bright or very smart', wrong: ['dull', 'dark', 'silly'] },
    { word: 'curious', def: 'wanting to know more', wrong: ['bored', 'tired', 'scared'] },
    { word: 'depend', def: 'rely on someone or something', wrong: ['ignore', 'avoid', 'refuse'] },
    { word: 'explore', def: 'travel to learn about new places', wrong: ['stay', 'hide', 'sleep'] },
    { word: 'familiar', def: 'something you know well', wrong: ['strange', 'new', 'foreign'] },
    { word: 'generous', def: 'willing to give and share', wrong: ['greedy', 'mean', 'selfish'] },
    { word: 'habitat', def: 'the natural home of an animal', wrong: ['cage', 'house', 'school'] },
    { word: 'identify', def: 'recognize or name something', wrong: ['forget', 'lose', 'hide'] },
    { word: 'legend', def: 'an old story passed down', wrong: ['fact', 'rule', 'math'] },
    { word: 'magnificent', def: 'extremely beautiful or impressive', wrong: ['ugly', 'plain', 'boring'] },
    { word: 'necessary', def: 'something you must have', wrong: ['optional', 'extra', 'useless'] },
    { word: 'observe', def: 'watch carefully', wrong: ['ignore', 'touch', 'break'] },
    { word: 'patient', def: 'able to wait without getting upset', wrong: ['rushed', 'angry', 'loud'] },
    { word: 'recognize', def: 'know something you have seen before', wrong: ['forget', 'ignore', 'miss'] },
    { word: 'scarce', def: 'not enough, hard to find', wrong: ['plenty', 'common', 'extra'] },
    { word: 'tradition', def: 'something done the same way for years', wrong: ['invention', 'accident', 'surprise'] },
    { word: 'valuable', def: 'worth a lot', wrong: ['worthless', 'cheap', 'broken'] },
    { word: 'weather', def: 'what it is like outside (rain, sun, snow)', wrong: ['season', 'time', 'place'] },
    { word: 'eager', def: 'really wanting to do something', wrong: ['lazy', 'bored', 'sleepy'] },
    { word: 'journey', def: 'a trip from one place to another', wrong: ['rest', 'stay', 'home'] },
    { word: 'destroy', def: 'break something completely', wrong: ['build', 'fix', 'save'] },
    { word: 'purchase', def: 'buy something', wrong: ['sell', 'steal', 'find'] },
    { word: 'remain', def: 'stay in the same place', wrong: ['leave', 'run', 'fly'] },
    { word: 'similar', def: 'almost the same', wrong: ['different', 'opposite', 'random'] },
    { word: 'separate', def: 'move apart', wrong: ['join', 'mix', 'connect'] },
    { word: 'strength', def: 'how strong something is', wrong: ['weakness', 'speed', 'height'] },
    { word: 'ancient', def: 'very very old', wrong: ['new', 'young', 'modern'] },
    { word: 'contain', def: 'hold something inside', wrong: ['release', 'empty', 'throw'] },
    { word: 'pleasant', def: 'nice and enjoyable', wrong: ['awful', 'boring', 'scary'] },
    { word: 'enormous', def: 'extremely large', wrong: ['tiny', 'small', 'short'] },
    { word: 'create', def: 'make something new', wrong: ['destroy', 'copy', 'lose'] },
    { word: 'sturdy', def: 'strong and not easy to break', wrong: ['weak', 'thin', 'soft'] },
    { word: 'damage', def: 'harm or break something', wrong: ['fix', 'help', 'protect'] },
  ],
  4: [
    { word: 'accurate', def: 'exactly correct', wrong: ['wrong', 'close', 'random'] },
    { word: 'benefit', def: 'something good that helps you', wrong: ['problem', 'cost', 'harm'] },
    { word: 'conflict', def: 'a disagreement or fight', wrong: ['peace', 'agreement', 'friendship'] },
    { word: 'demonstrate', def: 'show how something works', wrong: ['hide', 'guess', 'forget'] },
    { word: 'environment', def: 'the world around us (nature)', wrong: ['building', 'machine', 'computer'] },
    { word: 'frequently', def: 'happening often', wrong: ['rarely', 'never', 'once'] },
    { word: 'gradually', def: 'slowly, little by little', wrong: ['suddenly', 'quickly', 'instantly'] },
    { word: 'hesitate', def: 'pause before doing something', wrong: ['rush', 'jump', 'hurry'] },
    { word: 'influence', def: 'have an effect on someone', wrong: ['ignore', 'avoid', 'miss'] },
    { word: 'justify', def: 'give a good reason for something', wrong: ['deny', 'hide', 'refuse'] },
    { word: 'elaborate', def: 'explain in more detail', wrong: ['shorten', 'skip', 'simplify'] },
    { word: 'narrative', def: 'a story or account of events', wrong: ['picture', 'song', 'recipe'] },
    { word: 'perspective', def: 'a point of view', wrong: ['fact', 'rule', 'answer'] },
    { word: 'reluctant', def: 'not willing, hesitant', wrong: ['eager', 'excited', 'happy'] },
    { word: 'significant', def: 'important, meaningful', wrong: ['minor', 'tiny', 'boring'] },
    { word: 'theory', def: 'an idea that explains something', wrong: ['fact', 'rule', 'law'] },
    { word: 'unique', def: 'one of a kind, special', wrong: ['common', 'normal', 'regular'] },
    { word: 'visible', def: 'able to be seen', wrong: ['hidden', 'invisible', 'covered'] },
    { word: 'widespread', def: 'found in many places', wrong: ['rare', 'local', 'small'] },
    { word: 'achieve', def: 'succeed in doing something', wrong: ['fail', 'quit', 'lose'] },
    { word: 'ancient', def: 'from a very long time ago', wrong: ['modern', 'new', 'recent'] },
    { word: 'collapse', def: 'fall down suddenly', wrong: ['build', 'rise', 'grow'] },
    { word: 'enormous', def: 'extremely big', wrong: ['tiny', 'medium', 'small'] },
    { word: 'flexible', def: 'able to bend without breaking', wrong: ['stiff', 'rigid', 'hard'] },
    { word: 'investigate', def: 'look into carefully to find facts', wrong: ['ignore', 'avoid', 'forget'] },
    { word: 'preserve', def: 'keep safe and in good condition', wrong: ['destroy', 'damage', 'waste'] },
    { word: 'sufficient', def: 'enough for what is needed', wrong: ['lacking', 'missing', 'empty'] },
    { word: 'temporary', def: 'lasting only a short time', wrong: ['permanent', 'forever', 'eternal'] },
    { word: 'communicate', def: 'share information with others', wrong: ['hide', 'ignore', 'forget'] },
    { word: 'essential', def: 'absolutely needed', wrong: ['optional', 'extra', 'minor'] },
    { word: 'organize', def: 'arrange things in order', wrong: ['scatter', 'mess', 'mix'] },
    { word: 'conclusion', def: 'the end or final decision', wrong: ['beginning', 'start', 'intro'] },
    { word: 'previous', def: 'coming before in time', wrong: ['next', 'future', 'later'] },
    { word: 'responsible', def: 'in charge of something', wrong: ['careless', 'lazy', 'forgetful'] },
  ],
  5: [
    { word: 'abolish', def: 'officially end or get rid of', wrong: ['create', 'start', 'build'] },
    { word: 'consequence', def: 'the result of an action', wrong: ['cause', 'beginning', 'wish'] },
    { word: 'controversy', def: 'a public disagreement', wrong: ['agreement', 'peace', 'harmony'] },
    { word: 'endure', def: 'suffer through something difficult', wrong: ['enjoy', 'avoid', 'quit'] },
    { word: 'evidence', def: 'proof that shows something is true', wrong: ['guess', 'opinion', 'wish'] },
    { word: 'innovation', def: 'a new idea or invention', wrong: ['copy', 'tradition', 'routine'] },
    { word: 'interpret', def: 'explain the meaning of something', wrong: ['ignore', 'copy', 'delete'] },
    { word: 'modify', def: 'make small changes to something', wrong: ['destroy', 'keep', 'ignore'] },
    { word: 'persuade', def: 'convince someone to do something', wrong: ['force', 'trick', 'ignore'] },
    { word: 'phenomenon', def: 'something that happens that is interesting', wrong: ['normal', 'boring', 'nothing'] },
    { word: 'predict', def: 'say what will happen in the future', wrong: ['remember', 'forget', 'see'] },
    { word: 'resolve', def: 'find a solution to a problem', wrong: ['create', 'worsen', 'ignore'] },
    { word: 'symbolize', def: 'stand for or represent something', wrong: ['hide', 'destroy', 'copy'] },
    { word: 'transform', def: 'change completely', wrong: ['stay', 'keep', 'hold'] },
    { word: 'unanimous', def: 'everyone agrees', wrong: ['divided', 'confused', 'angry'] },
    { word: 'substantial', def: 'large in amount or importance', wrong: ['tiny', 'minor', 'weak'] },
    { word: 'hypothesis', def: 'an educated guess in science', wrong: ['fact', 'law', 'answer'] },
    { word: 'elaborate', def: 'detailed and complex', wrong: ['simple', 'plain', 'basic'] },
    { word: 'migrate', def: 'move from one place to another', wrong: ['stay', 'sleep', 'hide'] },
    { word: 'approximate', def: 'close to the exact amount', wrong: ['exact', 'wrong', 'random'] },
    { word: 'accumulate', def: 'gather or pile up over time', wrong: ['scatter', 'lose', 'shrink'] },
    { word: 'coordinate', def: 'organize things to work together', wrong: ['confuse', 'separate', 'scramble'] },
    { word: 'demonstrate', def: 'show clearly how something works', wrong: ['hide', 'confuse', 'trick'] },
    { word: 'sufficient', def: 'enough to meet needs', wrong: ['lacking', 'empty', 'scarce'] },
    { word: 'temporary', def: 'lasting only a short time', wrong: ['permanent', 'eternal', 'fixed'] },
    { word: 'conclusion', def: 'the end result or decision', wrong: ['start', 'middle', 'beginning'] },
    { word: 'significant', def: 'important and meaningful', wrong: ['minor', 'trivial', 'tiny'] },
    { word: 'independent', def: 'able to do things on your own', wrong: ['dependent', 'needy', 'helpless'] },
    { word: 'classify', def: 'sort into groups or categories', wrong: ['mix', 'scatter', 'confuse'] },
    { word: 'negotiate', def: 'discuss to reach an agreement', wrong: ['argue', 'fight', 'demand'] },
    { word: 'alternative', def: 'another choice or option', wrong: ['only', 'same', 'copy'] },
    { word: 'essential', def: 'absolutely necessary', wrong: ['optional', 'extra', 'bonus'] },
    { word: 'investigate', def: 'examine carefully to find answers', wrong: ['ignore', 'skip', 'assume'] },
    { word: 'summarize', def: 'tell the main points briefly', wrong: ['expand', 'repeat', 'ramble'] },
  ]
};

const sentencesByGrade = {
  1: [
    { sentence: 'The cat sat on the ___.',  a: 'mat', d: ['bat', 'hat', 'car'], e: 'Cats like to sit on soft mats!' },
    { sentence: 'I like to ___ in the park.', a: 'play', d: ['sleep', 'cook', 'drive'], e: 'Parks are fun places to play!' },
    { sentence: 'The sun is ___ today.', a: 'bright', d: ['dark', 'cold', 'quiet'], e: 'The sun shines bright light!' },
    { sentence: 'My dog likes to ___ a ball.', a: 'fetch', d: ['cook', 'read', 'paint'], e: 'Dogs love to run and fetch balls!' },
    { sentence: 'We ___ breakfast in the morning.', a: 'eat', d: ['throw', 'hide', 'paint'], e: 'We eat food for breakfast to start our day!' },
    { sentence: 'Fish live in the ___.', a: 'water', d: ['sky', 'tree', 'car'], e: 'Fish need water to breathe and swim!' },
    { sentence: 'I ___ my teeth before bed.', a: 'brush', d: ['throw', 'kick', 'hide'], e: 'We brush our teeth to keep them clean and healthy!' },
    { sentence: 'The ___ gives us milk.', a: 'cow', d: ['cat', 'fish', 'bird'], e: 'Cows on farms give us milk to drink!' },
    { sentence: 'Stars come out at ___.', a: 'night', d: ['lunch', 'morning', 'noon'], e: 'We can see stars twinkling in the dark night sky!' },
    { sentence: 'We wear a ___ when it rains.', a: 'coat', d: ['hat', 'ring', 'sock'], e: 'A coat keeps us dry when it rains outside!' },
    { sentence: 'A ___ has four legs and barks.', a: 'dog', d: ['fish', 'bird', 'snake'], e: 'Dogs are furry pets that bark and have four legs!' },
    { sentence: 'We use ___ to write.', a: 'pencil', d: ['fork', 'cup', 'shoe'], e: 'Pencils help us write letters and draw pictures!' },
    { sentence: 'The baby is ___.', a: 'small', d: ['old', 'tall', 'heavy'], e: 'Babies are very small when they are born!' },
    { sentence: 'I can ___ a book.', a: 'read', d: ['eat', 'throw', 'drive'], e: 'We use our eyes to read words in a book!' },
    { sentence: 'The sky is ___.', a: 'blue', d: ['green', 'red', 'brown'], e: 'On a clear day, the sky looks blue!' },
  ],
  2: [
    { sentence: 'The bird built a ___ in the tree.', a: 'nest', d: ['car', 'book', 'shoe'], e: 'Birds build nests to live in and keep their babies safe!' },
    { sentence: 'After the rain, we saw a ___.', a: 'rainbow', d: ['snowman', 'star', 'moon'], e: 'Rainbows appear when sun shines through rain droplets!' },
    { sentence: 'The farmer grows ___ in the field.', a: 'crops', d: ['toys', 'books', 'cars'], e: 'Farmers grow food crops like wheat and vegetables!' },
    { sentence: 'We use a ___ to tell time.', a: 'clock', d: ['shoe', 'chair', 'book'], e: 'Clocks have numbers and hands that show us the time!' },
    { sentence: 'The ice cream was ___ on a hot day.', a: 'refreshing', d: ['scary', 'loud', 'dark'], e: 'Cold ice cream feels refreshing when it is hot outside!' },
    { sentence: 'A caterpillar turns into a ___.', a: 'butterfly', d: ['fish', 'dog', 'rock'], e: 'Caterpillars go through metamorphosis to become butterflies!' },
    { sentence: 'We plant ___ to grow flowers.', a: 'seeds', d: ['rocks', 'toys', 'books'], e: 'Seeds are tiny packages that grow into beautiful plants!' },
    { sentence: 'The library is full of ___.', a: 'books', d: ['food', 'cars', 'animals'], e: 'Libraries have many books for us to read and learn from!' },
    { sentence: 'The moon comes out at ___.', a: 'night', d: ['breakfast', 'lunch', 'morning'], e: 'The moon shines in the dark night sky!' },
    { sentence: 'We use a ___ to eat soup.', a: 'spoon', d: ['fork', 'knife', 'cup'], e: 'Spoons are perfect for scooping up soup!' },
    { sentence: 'In winter, water turns to ___.', a: 'ice', d: ['fire', 'sand', 'grass'], e: 'When water gets very cold, it freezes into ice!' },
    { sentence: 'A doctor helps people who are ___.', a: 'sick', d: ['happy', 'tall', 'fast'], e: 'Doctors take care of people when they feel sick!' },
    { sentence: 'The opposite of night is ___.', a: 'day', d: ['dark', 'sleep', 'moon'], e: 'Day is when the sun is out - the opposite of night!' },
    { sentence: 'Bees make ___.', a: 'honey', d: ['milk', 'bread', 'cheese'], e: 'Bees collect nectar from flowers to make sweet honey!' },
    { sentence: 'A ___ is a baby frog.', a: 'tadpole', d: ['puppy', 'kitten', 'chick'], e: 'Tadpoles are baby frogs that live in water before growing legs!' },
  ],
  3: [
    { sentence: 'The explorers used a ___ to find their way.', a: 'compass', d: ['pillow', 'pencil', 'spoon'], e: 'A compass points north and helps people navigate!' },
    { sentence: 'Plants need water, sunlight, and ___ to grow.', a: 'soil', d: ['ice', 'candy', 'paint'], e: 'Soil has nutrients that plants need to grow strong!' },
    { sentence: 'The opposite of ancient is ___.', a: 'modern', d: ['old', 'broken', 'heavy'], e: 'Modern means new and current, the opposite of ancient!' },
    { sentence: 'A group of fish swimming together is called a ___.', a: 'school', d: ['team', 'class', 'band'], e: 'A group of fish is called a school of fish!' },
    { sentence: 'The scientist did an ___ to test her idea.', a: 'experiment', d: ['exercise', 'argument', 'explosion'], e: 'Scientists do experiments to see if their ideas are correct!' },
  ],
  4: [
    { sentence: 'The author wrote the story from the ___ of a young girl.', a: 'perspective', d: ['roof', 'kitchen', 'bottom'], e: 'Perspective means the point of view or angle of the storyteller!' },
    { sentence: 'Recycling has a positive ___ on the environment.', a: 'impact', d: ['color', 'taste', 'sound'], e: 'Impact means an effect or influence on something!' },
    { sentence: 'The detective gathered ___ to solve the mystery.', a: 'evidence', d: ['flowers', 'food', 'toys'], e: 'Evidence is proof or clues that help explain what happened!' },
    { sentence: 'The population of the city has ___ grown over the years.', a: 'gradually', d: ['loudly', 'angrily', 'colorfully'], e: 'Gradually means slowly, a little bit at a time!' },
    { sentence: 'It is important to ___ your sources in a research report.', a: 'cite', d: ['hide', 'eat', 'color'], e: 'Citing sources means telling where you found your information!' },
  ],
  5: [
    { sentence: 'The mayor proposed a ___ to improve public transportation.', a: 'plan', d: ['game', 'song', 'meal'], e: 'Leaders propose plans to make things better for everyone!' },
    { sentence: 'The novel contains many ___ that hint at the ending.', a: 'clues', d: ['recipes', 'maps', 'songs'], e: 'Authors leave clues throughout stories to hint at what comes next!' },
    { sentence: 'Scientists ___ that temperatures will rise in coming decades.', a: 'predict', d: ['forget', 'deny', 'paint'], e: 'Predict means to say what will likely happen based on evidence!' },
    { sentence: 'The two countries signed a ___ to end the conflict.', a: 'treaty', d: ['recipe', 'poem', 'ticket'], e: 'A treaty is a formal agreement between groups or countries!' },
    { sentence: 'The butterfly undergoes a ___ from caterpillar to adult.', a: 'transformation', d: ['vacation', 'celebration', 'conversation'], e: 'Transformation means a complete change in form!' },
  ]
};

const comprehensionByGrade = {
  3: [
    {
      passage: 'Bees are very important insects. They fly from flower to flower collecting nectar. While doing this, they spread pollen which helps new flowers grow. Without bees, many plants could not make seeds.',
      questions: [
        { q: 'What do bees collect from flowers?', a: 'Nectar', d: ['Leaves', 'Water', 'Seeds'], e: 'The passage says bees fly from flower to flower collecting nectar!' },
        { q: 'What happens when bees spread pollen?', a: 'New flowers can grow', d: ['Bees get bigger', 'Rain starts', 'Wind blows'], e: 'The passage explains that spreading pollen helps new flowers grow!' },
        { q: 'Why are bees important?', a: 'They help plants make seeds', d: ['They make honey for stores', 'They eat bugs', 'They are pretty'], e: 'The passage says without bees, many plants could not make seeds!' },
      ]
    },
    {
      passage: 'The water cycle is how water moves around Earth. The sun heats water in oceans and lakes. The water turns into vapor and rises into the sky. It forms clouds, then falls back as rain or snow.',
      questions: [
        { q: 'What heats the water in oceans?', a: 'The sun', d: ['The moon', 'Fire', 'Wind'], e: 'The passage says the sun heats water in oceans and lakes!' },
        { q: 'What does water vapor form in the sky?', a: 'Clouds', d: ['Stars', 'Rainbows', 'Mountains'], e: 'The passage says water vapor rises and forms clouds!' },
        { q: 'What is this passage mostly about?', a: 'How water moves around Earth', d: ['Types of fish', 'Building boats', 'Swimming lessons'], e: 'The passage is explaining the water cycle - how water moves around Earth!' },
      ]
    },
  ],
  4: [
    {
      passage: 'Ancient Egyptians built the pyramids thousands of years ago. These huge stone structures were tombs for pharaohs. Workers moved massive blocks of stone without modern machines. Scientists still debate exactly how they accomplished this amazing feat.',
      questions: [
        { q: 'What were the pyramids used for?', a: 'Tombs for pharaohs', d: ['Schools', 'Stores', 'Playgrounds'], e: 'The passage states the pyramids were tombs for pharaohs!' },
        { q: 'What makes the pyramids impressive?', a: 'They were built without modern machines', d: ['They are painted', 'They have windows', 'They are small'], e: 'Workers moved massive stones without modern machines - that is incredible!' },
        { q: 'What do scientists still wonder about?', a: 'How the pyramids were built', d: ['Who lives there now', 'What color they were', 'How old the pharaohs were'], e: 'Scientists still debate exactly how workers accomplished building them!' },
      ]
    },
    {
      passage: 'Volcanoes form when hot melted rock called magma pushes up from deep inside Earth. When magma reaches the surface, it is called lava. Some volcanoes erupt violently, while others release lava slowly. Volcanoes can create new land over time.',
      questions: [
        { q: 'What is magma called when it reaches the surface?', a: 'Lava', d: ['Rock', 'Mud', 'Steam'], e: 'The passage says when magma reaches the surface, it is called lava!' },
        { q: 'Where does magma come from?', a: 'Deep inside Earth', d: ['The ocean', 'The sky', 'The moon'], e: 'The passage says magma pushes up from deep inside Earth!' },
        { q: 'What can volcanoes create over time?', a: 'New land', d: ['New oceans', 'New stars', 'New animals'], e: 'The passage states that volcanoes can create new land over time!' },
      ]
    },
  ],
  5: [
    {
      passage: 'The Amazon Rainforest is the largest tropical rainforest on Earth. It covers parts of nine countries in South America. This forest produces about 20% of the world\'s oxygen and is home to millions of species. Deforestation threatens this vital ecosystem, as trees are cut for farming and lumber.',
      questions: [
        { q: 'What percentage of the world\'s oxygen does the Amazon produce?', a: 'About 20%', d: ['About 50%', 'About 5%', 'About 80%'], e: 'The passage says the Amazon produces about 20% of the world\'s oxygen!' },
        { q: 'What threatens the Amazon Rainforest?', a: 'Deforestation', d: ['Flooding', 'Freezing', 'Earthquakes'], e: 'The passage says deforestation (cutting trees) threatens this ecosystem!' },
        { q: 'How many countries does the Amazon cover?', a: 'Nine', d: ['Three', 'Five', 'Twelve'], e: 'The passage states it covers parts of nine countries in South America!' },
      ]
    },
    {
      passage: 'The human body has about 206 bones that make up the skeleton. Bones protect organs, help us move, and store minerals. The smallest bone is in the ear, and the longest is the femur in the thigh. As children grow, some bones fuse together, which is why babies have more bones than adults.',
      questions: [
        { q: 'How many bones does the adult human body have?', a: 'About 206', d: ['About 100', 'About 500', 'About 50'], e: 'The passage says the human body has about 206 bones!' },
        { q: 'Where is the smallest bone located?', a: 'In the ear', d: ['In the hand', 'In the foot', 'In the nose'], e: 'The passage states the smallest bone is in the ear!' },
        { q: 'Why do babies have more bones than adults?', a: 'Some bones fuse together as we grow', d: ['Babies grow extra bones', 'Adults lose bones', 'Babies eat more calcium'], e: 'The passage explains that as children grow, some bones fuse together!' },
      ]
    },
  ]
};

function readingQuestions(grade) {
  const questions = [];

  // Vocabulary: "What does ___ mean?"
  const vocab = vocabByGrade[grade] || [];
  vocab.forEach(v => {
    questions.push({
      question_text: `What does the word "${v.word}" mean?`,
      ...makeMCOptions(v.def, v.wrong),
      explanation: `"${v.word}" means ${v.def}. Try using it in a sentence!`
    });
  });

  // "Which word means ___?"
  vocab.forEach(v => {
    questions.push({
      question_text: `Which word means "${v.def}"?`,
      ...makeMCOptions(v.word, v.wrong),
      explanation: `The word "${v.word}" means ${v.def}!`
    });
  });

  // Antonyms
  const antonyms = vocab.slice(0, 10).map(v => ({
    question_text: `Which word is the OPPOSITE of "${v.word}"?`,
    ...makeMCOptions(v.wrong[0], [v.word, v.wrong[1], v.wrong[2]]),
    explanation: `The opposite of "${v.word}" is "${v.wrong[0]}"!`
  }));
  questions.push(...antonyms);

  // Sentence completion
  const sentences = sentencesByGrade[grade] || [];
  sentences.forEach(s => {
    questions.push({
      question_text: `Complete the sentence: ${s.sentence}`,
      ...makeMCOptions(s.a, s.d),
      explanation: s.e
    });
  });

  // Reading comprehension (grades 3-5)
  const comprehensions = comprehensionByGrade[grade] || [];
  comprehensions.forEach(c => {
    c.questions.forEach(cq => {
      questions.push({
        question_text: `Read the passage and answer:\n\n"${c.passage}"\n\n${cq.q}`,
        ...makeMCOptions(cq.a, cq.d),
        explanation: cq.e
      });
    });
  });

  // Context clues (grades 3-5)
  if (grade >= 3) {
    const contextQs = vocab.slice(0, 10).map(v => ({
      question_text: `In the sentence "The ${v.word} answer was correct," what does "${v.word}" most likely mean?`,
      ...makeMCOptions(v.def, v.wrong),
      explanation: `Based on context, "${v.word}" means ${v.def}!`
    }));
    questions.push(...contextQs);
  }

  // "Use in a sentence" type - which sentence uses the word correctly?
  vocab.slice(0, 10).forEach(v => {
    questions.push({
      question_text: `Which sentence uses the word "${v.word}" correctly?`,
      ...makeMCOptions(
        `That was very ${v.word}.`,
        [`I ${v.wrong[0]} the ${v.word}.`, `The ${v.wrong[1]} is ${v.word}.`, `We ${v.wrong[2]} it.`]
      ),
      explanation: `"${v.word}" means ${v.def}, so using it to describe something makes sense!`
    });
  });

  return questions.slice(0, 120);
}

// ============================================================
// MAIN SEED FUNCTION
// ============================================================

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('DELETE FROM game_plays');
    await client.query('DELETE FROM quiz_attempts');
    await client.query('DELETE FROM questions');
    await client.query('DELETE FROM users');

    const mathGenerators = [mathGrade1, mathGrade2, mathGrade3, mathGrade4, mathGrade5];
    let totalInserted = 0;

    for (let grade = 1; grade <= 5; grade++) {
      // Math questions
      const mathQs = mathGenerators[grade - 1]();
      for (const q of mathQs) {
        await client.query(
          `INSERT INTO questions (subject, grade, question_text, options, correct_answer, explanation)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          ['math', grade, q.question_text, JSON.stringify(q.options), q.correct, q.explanation]
        );
        totalInserted++;
      }

      // Reading questions
      const readQs = readingQuestions(grade);
      for (const q of readQs) {
        await client.query(
          `INSERT INTO questions (subject, grade, question_text, options, correct_answer, explanation)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          ['reading', grade, q.question_text, JSON.stringify(q.options), q.correct, q.explanation]
        );
        totalInserted++;
      }

      const mathCount = mathQs.length;
      const readCount = readQs.length;
      console.log(`Grade ${grade}: ${mathCount} math + ${readCount} reading = ${mathCount + readCount} questions`);
    }

    console.log(`\nTotal questions inserted: ${totalInserted}`);
  } finally {
    client.release();
    await pool.end();
  }
}

export { mathGrade1, mathGrade2, mathGrade3, mathGrade4, mathGrade5, readingQuestions };

// Only auto-run when called directly (not when imported)
import { fileURLToPath } from 'url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed().catch(err => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}
