
import { MoodType, MoodConfig } from './types';

export const MOODS: Record<MoodType, MoodConfig> = {
  [MoodType.ECSTATIC]: {
    emoji: '🤩',
    label: 'Ecstatic',
    color: '#FDE68A',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-700',
    value: 5,
  },
  [MoodType.HAPPY]: {
    emoji: '😊',
    label: 'Happy',
    color: '#BAF3DB',
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
    value: 4,
  },
  [MoodType.NEUTRAL]: {
    emoji: '😐',
    label: 'Neutral',
    color: '#E0E7FF',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    value: 3,
  },
  [MoodType.SAD]: {
    emoji: '😔',
    label: 'Sad',
    color: '#DDD6FE',
    bgColor: 'bg-indigo-100',
    textColor: 'text-indigo-700',
    value: 2,
  },
  [MoodType.TIRED]: {
    emoji: '😴',
    label: 'Tired',
    color: '#FCE7F3',
    bgColor: 'bg-pink-100',
    textColor: 'text-pink-700',
    value: 1,
  },
  [MoodType.ANGRY]: {
    emoji: '😤',
    label: 'Angry',
    color: '#FECACA',
    bgColor: 'bg-red-100',
    textColor: 'text-red-700',
    value: 0,
  },
};

export const LOCAL_STORAGE_KEY = 'purrfect_moods_data';
