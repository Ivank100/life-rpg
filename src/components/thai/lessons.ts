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

/** Reading and writing: the ribbon's name, and the Thai it shows once done. */
export const SIGNS: readonly { name: string; thai: string }[] = [
  { name: 'Consonants', thai: 'ก' },
  { name: 'Vowels', thai: 'า' },
  { name: 'Simple words', thai: 'แมว' },
  { name: 'Tones', thai: 'ก่ ก้' },
  { name: 'Signs', thai: 'ทางออก' },
  { name: 'Your day', thai: 'วันนี้' },
  { name: 'Children’s book', thai: 'นิทาน' },
  { name: 'Subtitles', thai: 'ซับไทย' },
  { name: 'News', thai: 'ข่าว' },
];
