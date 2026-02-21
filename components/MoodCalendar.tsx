
import React, { useState } from 'react';
import { MoodEntry } from '../types';
import { MOODS } from '../constants';

interface MoodCalendarProps {
  entries: MoodEntry[];
}

const MoodCalendar: React.FC<MoodCalendarProps> = ({ entries }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1));

  const entryMap = entries.reduce((acc, entry) => {
    const d = new Date(entry.date);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    acc[key] = entry;
    return acc;
  }, {} as Record<string, MoodEntry>);

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-700">{monthName} {year}</h3>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors">◀</button>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors">▶</button>
        </div>
      </div>

      <div className="calendar-grid gap-2 text-center text-xs font-medium text-gray-400 mb-2">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d}>{d}</div>)}
      </div>

      <div className="calendar-grid gap-2">
        {days.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          
          const key = `${year}-${month}-${day}`;
          const entry = entryMap[key];
          const moodConfig = entry ? MOODS[entry.mood] : null;

          return (
            <div 
              key={idx} 
              className={`
                aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                ${moodConfig ? moodConfig.bgColor + ' ' + moodConfig.textColor : 'bg-gray-50 text-gray-400'}
                ${entry ? 'shadow-sm' : ''}
              `}
            >
              {day}
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 flex flex-wrap gap-2 justify-center">
        {Object.values(MOODS).map(m => (
          <div key={m.label} className="flex items-center gap-1 text-[10px]">
            <div className={`w-3 h-3 rounded-full ${m.bgColor}`} />
            <span className="text-gray-500">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodCalendar;
