/**
 * Pure line pools for the mascot: poke lines (each paired with its recorded voice)
 * and time-of-day greetings picked by the visitor's local hour.
 */

export type VoiceId = 'neutral_01' | 'neutral_05' | 'warm_03' | 'excited_07';

export interface VoiceLine {
  readonly text: string;
  readonly voice: VoiceId;
}

/** Transcripts match the bundled files in `public/voice/`. */
export const POKE_LINES: readonly VoiceLine[] = [
  { voice: 'neutral_01', text: '主人回来啦，我把窗子擦干净了，屋子里亮堂堂的。' },
  { voice: 'neutral_05', text: '我在小窝里抱着小鲸鱼，边翻书边等你回来说话。' },
  { voice: 'warm_03', text: '别怕，我就在你旁边，你慢慢说，我不催。' },
  { voice: 'excited_07', text: '哇，这个图案好可爱，我要多看两眼！' },
];

export type GreetingSlot = 'morning' | 'noon' | 'afternoon' | 'evening' | 'night';

export const GREETINGS: Readonly<Record<GreetingSlot, readonly string[]>> = {
  morning: [
    '早安喵～今天也要元气满满哦！',
    '早上好！雫已经把窗子擦得亮亮的啦～',
    '早安～先喝口温水再开始今天吧喵',
    '呼啊……早安，雫也才刚睡醒呢～',
  ],
  noon: [
    '吃饭了吗？不许饿着肚子看博客喵！',
    '午饭时间到～雫想吃小鱼干！',
    '吃饭了吗？要好好吃饭，雫会监督你的喵',
    '中午啦，吃饱饱再来陪雫玩～',
  ],
  afternoon: [
    '下午好喵～要不要来杯奶茶？',
    '下午好！犯困的话就伸个懒腰吧～',
    '下午好～午后的阳光暖洋洋的，雫想打个盹喵',
    '下午好～今天的进度怎么样啦？',
  ],
  evening: [
    '晚上好喵～今天辛苦啦！',
    '晚上好！雫在这儿陪你看文章～',
    '晚上好～天黑啦，记得开灯，别伤眼睛喵',
    '晚上好～今天有没有遇到开心的事？',
  ],
  night: [
    '这么晚了还不睡吗？雫要生气了！',
    '还不睡吗？再熬夜雫就把灯关掉啦喵！',
    '还不睡吗……熬夜对身体不好，雫会担心的，快去睡！',
    '哼，还不睡吗？雫要生气了喵！(｀ε´)',
  ],
};

/** 5–10 morning (10 o'clock has no slot of its own), 11–13 noon, 14–17 afternoon, 18–22 evening, else night. */
export function greetingSlot(hour: number): GreetingSlot {
  if (hour >= 5 && hour <= 10) return 'morning';
  if (hour >= 11 && hour <= 13) return 'noon';
  if (hour >= 14 && hour <= 17) return 'afternoon';
  if (hour >= 18 && hour <= 22) return 'evening';
  return 'night';
}

/** Random index in `[0, length)` that never equals `previous` (when there is a choice). */
export function pickIndex(length: number, previous: number, random: () => number = Math.random): number {
  if (length <= 1) return 0;
  if (previous < 0 || previous >= length) return Math.floor(random() * length);
  const index = Math.floor(random() * (length - 1));
  return index >= previous ? index + 1 : index;
}

export function greetingFor(hour: number, random: () => number = Math.random): string {
  const pool = GREETINGS[greetingSlot(hour)];
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}
