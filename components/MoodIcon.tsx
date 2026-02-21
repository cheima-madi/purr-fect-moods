
import React from 'react';
import { MoodType } from '../types';
import { MOODS } from '../constants';

interface MoodIconProps {
  mood: MoodType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
  onClick?: () => void;
}

const MoodIcon: React.FC<MoodIconProps> = ({ mood, size = 'md', active = false, onClick }) => {
  const config = MOODS[mood];
  
  const sizeClasses = {
    sm: 'text-xl w-10 h-10',
    md: 'text-3xl w-14 h-14',
    lg: 'text-4xl w-20 h-20',
    xl: 'text-6xl w-28 h-28',
  };

  return (
    <button
      onClick={onClick}
      className={`
        flex items-center justify-center rounded-full transition-all duration-300 transform
        ${config.bgColor} ${sizeClasses[size]}
        ${active ? 'scale-110 shadow-lg ring-4 ring-offset-2 ring-pink-300' : 'opacity-80 hover:opacity-100 hover:scale-105'}
        cursor-pointer
      `}
      title={config.label}
    >
      <span className={`${active ? 'animate-bounce' : ''}`}>
        {config.emoji}
      </span>
    </button>
  );
};

export default MoodIcon;
