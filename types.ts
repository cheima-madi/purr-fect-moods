
export enum MoodType {
  ECSTATIC = 'ECSTATIC',
  HAPPY = 'HAPPY',
  NEUTRAL = 'NEUTRAL',
  SAD = 'SAD',
  TIRED = 'TIRED',
  ANGRY = 'ANGRY'
}

export interface MoodConfig {
  emoji: string;
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
  value: number;
}

export interface MoodEntry {
  id: string;
  date: string; // ISO String
  mood: MoodType;
  note: string;
}

export type View = 'today' | 'history' | 'calendar';
