
import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { MoodEntry } from '../types';
import { MOODS } from '../constants';

interface MoodChartProps {
  entries: MoodEntry[];
}

const MoodChart: React.FC<MoodChartProps> = ({ entries }) => {
  const data = entries.slice(-10).map(e => ({
    date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: MOODS[e.mood].value,
    mood: MOODS[e.mood].label
  }));

  if (data.length === 0) {
    return (
      <div className="h-48 flex flex-col items-center justify-center text-gray-300 bg-white/40 rounded-[2rem] border-2 border-dashed border-white/60">
        <span className="text-4xl mb-2">☁️</span>
        <span className="text-xs font-bold uppercase tracking-widest">No data to purr-sent</span>
      </div>
    );
  }

  return (
    <div className="h-72 w-full bg-white/80 backdrop-blur rounded-[2.5rem] p-6 shadow-xl shadow-pink-100/30 border border-white">
      <h3 className="text-gray-700 text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
        <span className="text-pink-400 text-lg">📈</span> Mood Rhythm
      </h3>
      <ResponsiveContainer width="100%" height="75%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F472B6" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#F472B6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 700 }} 
          />
          <YAxis 
            domain={[0, 5]} 
            hide 
          />
          <Tooltip 
            cursor={{ stroke: '#FBCFE8', strokeWidth: 2 }}
            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
            itemStyle={{ fontWeight: 900, color: '#DB2777', fontSize: '12px' }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#F472B6" 
            fillOpacity={1} 
            fill="url(#colorMood)" 
            strokeWidth={4}
            animationDuration={2000}
            dot={{ r: 4, fill: '#F472B6', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 7, fill: '#DB2777', stroke: '#fff', strokeWidth: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MoodChart;
