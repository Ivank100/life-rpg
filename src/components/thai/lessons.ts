/** What the Thai pages show for each step, in step order. The goals and XP stay in lib/game/skills.ts. */
export const SURVIVAL = 'mind-thai-survival';
export const SCRIPT = 'mind-thai-script';

export interface Word {
  name: string;
  about: string;
  thai: string;
  /** Roughly how to say it. */
  sound: string;
  means: string;
}

/** Survival Thai. Pictures are public/thai/word-<step>-ink.webp, coloured by -wash.webp. */
export const WORDS: readonly Word[] = [
  { name: 'Say hello', about: 'Greet and thank someone properly', thai: 'สวัสดีครับ', sound: 'sawatdee khrap', means: 'Hello' },
  { name: 'Numbers and prices', about: 'Count to 100 and say any price', thai: 'ห้าสิบบาท', sound: 'ha sip baht', means: 'Fifty baht' },
  { name: 'Introduce yourself', about: 'Say who you are', thai: 'ผมชื่อ…', sound: 'phom chue …', means: 'My name is …' },
  { name: 'Order food', about: 'Order a meal and pay', thai: 'ขอข้าวผัด', sound: 'kho khao phat', means: 'Fried rice, please' },
  { name: 'Take a taxi', about: 'Direct the driver home', thai: 'เลี้ยวซ้าย', sound: 'liao sai', means: 'Turn left' },
  { name: 'Set a time to meet', about: 'Agree on a day and hour', thai: 'เจอกันบ่ายสอง', sound: 'jer kan bai song', means: 'See you at two' },
  { name: 'Talk about weather', about: 'Make small talk about it', thai: 'วันนี้ร้อนมาก', sound: 'wan nee ron mak', means: 'It’s so hot today' },
  { name: 'Talk about family', about: 'Describe who is in yours', thai: 'นี่แม่ผม', sound: 'nee mae phom', means: 'This is my mum' },
  { name: 'Say your birthday', about: 'Tell someone the date', thai: 'เกิดวันที่สิบ', sound: 'koet wan thee sip', means: 'Born on the 10th' },
  { name: 'Haggle at a market', about: 'Buy something for less', thai: 'ลดได้ไหม', sound: 'lot dai mai', means: 'Can you go lower?' },
];

/** Reading and writing. Pictures are public/thai/read-<step>-ink.webp and -wash.webp. */
export const SIGNS: readonly Word[] = [
  { name: 'Consonants', about: 'Write all 44 from memory', thai: 'ก ไก่', sound: 'ko kai', means: 'K, as in chicken' },
  { name: 'Vowels', about: 'Write all of them from memory', thai: 'อา อี อู', sound: 'aa, ee, oo', means: 'Three of the long vowels' },
  { name: 'Simple words', about: 'Read 20 of them aloud', thai: 'แมว', sound: 'maew', means: 'Cat' },
  { name: 'Tones', about: 'Say the tone of any simple word you read', thai: 'มา ม้า หมา', sound: 'maa, maa, maa', means: 'Come, horse, dog' },
  { name: 'Signs', about: 'Read a menu or street signs without help', thai: 'ทางออก', sound: 'thang ok', means: 'Way out' },
  { name: 'Your day', about: 'Write a short paragraph about it', thai: 'วันนี้ผม…', sound: 'wan nee phom …', means: 'Today I …' },
  { name: 'Children’s book', about: 'Read one', thai: 'กาลครั้งหนึ่ง', sound: 'kan khrang nueng', means: 'Once upon a time' },
  { name: 'Subtitles', about: 'Watch an episode with Thai subtitles', thai: 'ซับไทย', sound: 'sap thai', means: 'Thai subtitles' },
  { name: 'News', about: 'Read an article', thai: 'ข่าววันนี้', sound: 'khao wan nee', means: 'Today’s news' },
];

/** Each path's words, the name its pictures start with, and the painting behind them. */
export const LESSONS = {
  [SURVIVAL]: { words: WORDS, art: 'word', backdrop: 'hall' },
  [SCRIPT]: { words: SIGNS, art: 'read', backdrop: 'jerome' },
} as const;

export type Lesson = (typeof LESSONS)[keyof typeof LESSONS];
export const lessonFor = (pathId: string): Lesson => (pathId === SCRIPT ? LESSONS[SCRIPT] : LESSONS[SURVIVAL]);
