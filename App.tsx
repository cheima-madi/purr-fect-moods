
import React, { useState, useEffect, useMemo } from 'react';
import { MoodType, MoodEntry, View } from './types';
import { MOODS, LOCAL_STORAGE_KEY } from './constants';
import MoodIcon from './components/MoodIcon';
import MoodChart from './components/MoodChart';
import MoodCalendar from './components/MoodCalendar';
import { getMoodInsight } from './services/geminiService';

const App: React.FC = () => {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [currentView, setCurrentView] = useState<View>('today');
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [note, setNote] = useState('');
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  // Load data
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse storage", e);
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  // Handle today's entry check
  const todayEntry = useMemo(() => {
    const todayStr = new Date().toDateString();
    return entries.find(e => new Date(e.date).toDateString() === todayStr);
  }, [entries]);

  useEffect(() => {
    if (todayEntry) {
      setSelectedMood(todayEntry.mood);
      setNote(todayEntry.note);
    } else {
      setSelectedMood(null);
      setNote('');
    }
  }, [todayEntry, currentView]);

  const streak = useMemo(() => {
    if (entries.length === 0) return 0;
    
    // Fix: Explicitly type the Set and cast 'd' to string to satisfy the Date constructor and avoid 'unknown' type inference.
    const dates = Array.from(new Set<string>(entries.map(e => new Date(e.date).toDateString())))
      .map(d => new Date(d as string))
      .sort((a, b) => b.getTime() - a.getTime());

    let count = 0;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let expectedDate = today;
    const lastEntryDate = dates[0];
    const diff = Math.floor((today.getTime() - lastEntryDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff > 1) return 0;
    if (diff === 1) expectedDate = lastEntryDate;

    for (const date of dates) {
      if (date.getTime() === expectedDate.getTime()) {
        count++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [entries]);

  const handleSaveEntry = () => {
    if (!selectedMood) return;

    const newEntry: MoodEntry = {
      id: todayEntry?.id || Date.now().toString(),
      date: todayEntry?.date || new Date().toISOString(),
      mood: selectedMood,
      note: note,
    };

    if (todayEntry) {
      setEntries(prev => prev.map(e => e.id === todayEntry.id ? newEntry : e));
    } else {
      setEntries(prev => [...prev, newEntry]);
    }
    
    // Switch view to history after a short delay for feedback
    setTimeout(() => setCurrentView('history'), 600);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    setShowDeleteConfirm(null);
  };

  const fetchInsight = async () => {
    if (entries.length < 1) return;
    setIsLoadingInsight(true);
    const text = await getMoodInsight(entries);
    setAiInsight(text);
    setIsLoadingInsight(false);
  };

  const currentThemeBg = selectedMood ? MOODS[selectedMood].bgColor : 'bg-pink-50';

  return (
    <div className={`min-h-screen ${currentThemeBg} transition-colors duration-1000 pb-32 font-sans overflow-x-hidden`}>
      {/* Header */}
      <header className="p-6 flex justify-between items-center max-w-2xl mx-auto">
        <div className="animate-in fade-in slide-in-from-top-2 duration-500">
          <h1 className="text-3xl font-black text-pink-500 flex items-center gap-2 drop-shadow-sm">
            Purr-fect Moods 🐾
          </h1>
          <p className="text-gray-500 text-xs font-medium tracking-wide uppercase">Your digital paws-itivity journal</p>
        </div>
        <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-sm border border-pink-100 flex items-center gap-2 animate-in zoom-in duration-700">
          <span className="text-2xl animate-pulse">🔥</span>
          <div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-none">Streak</div>
            <div className="text-lg font-bold text-pink-600 leading-none">{streak} Days</div>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 space-y-6">
        {currentView === 'today' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <section className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 shadow-2xl shadow-pink-200/40 border border-white/50">
              <h2 className="text-2xl font-black text-gray-800 mb-2 text-center">How's your heart?</h2>
              <p className="text-gray-400 text-center text-sm mb-8 font-medium">Capture this moment, meow!</p>
              
              <div className="grid grid-cols-3 gap-6 mb-8 justify-items-center">
                {(Object.keys(MOODS) as MoodType[]).map(m => (
                  <div key={m} className="flex flex-col items-center gap-2 group">
                    <MoodIcon 
                      mood={m} 
                      size="md" 
                      active={selectedMood === m} 
                      onClick={() => setSelectedMood(m)} 
                    />
                    <span className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${selectedMood === m ? 'text-pink-500' : 'text-gray-300 group-hover:text-gray-400'}`}>
                      {MOODS[m].label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Whisper your thoughts here..."
                    className="w-full bg-pink-50/30 rounded-3xl p-5 text-sm focus:outline-none focus:ring-4 focus:ring-pink-100 border-2 border-transparent focus:border-pink-200 transition-all shadow-inner min-h-[120px] resize-none text-gray-700 placeholder:text-gray-300"
                  />
                  <div className="absolute bottom-4 right-4 text-[10px] font-bold text-gray-300 pointer-events-none uppercase">
                    {note.length} chars
                  </div>
                </div>
                
                <button
                  onClick={handleSaveEntry}
                  disabled={!selectedMood}
                  className={`
                    w-full py-5 rounded-[2rem] font-black text-lg shadow-xl transition-all active:scale-[0.98] active:brightness-95
                    ${selectedMood 
                      ? 'bg-gradient-to-br from-pink-400 via-rose-400 to-orange-300 text-white shadow-pink-200/50 hover:shadow-pink-300/60' 
                      : 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'}
                  `}
                >
                  {todayEntry ? 'Update Daily Log' : 'Save for Today ✨'}
                </button>
              </div>
            </section>

            <section className="bg-white/40 backdrop-blur rounded-[2rem] p-6 border border-white/60 shadow-inner group overflow-hidden relative">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-indigo-600 font-black text-sm uppercase tracking-widest flex items-center gap-2">
                  <span className="animate-spin-slow text-lg">🎡</span> Whisker Wisdom
                </h3>
                {aiInsight && (
                   <button 
                    onClick={fetchInsight}
                    disabled={isLoadingInsight}
                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-600 transition-colors uppercase tracking-wider"
                  >
                    {isLoadingInsight ? 'Thinking...' : 'Refresh'}
                  </button>
                )}
              </div>
              <div className={`text-gray-600 text-sm italic leading-relaxed min-h-[3rem] ${isLoadingInsight ? 'animate-pulse opacity-50' : ''}`}>
                {aiInsight || (isLoadingInsight ? "Purr-cy is gazing at the stars for you..." : entries.length < 1 ? "Start logging to unlock AI cat wisdom!" : "Need some paws-itive vibes?")}
              </div>
              {!aiInsight && !isLoadingInsight && entries.length >= 1 && (
                <button 
                  onClick={fetchInsight}
                  className="mt-4 w-full py-3 text-xs font-black text-indigo-500 bg-white/80 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all active:scale-95 border border-indigo-50 uppercase tracking-widest"
                >
                  Ask Purr-cy 🐾
                </button>
              )}
            </section>
          </div>
        )}

        {currentView === 'history' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <MoodChart entries={entries} />
            
            <section className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <h3 className="font-black text-gray-700 uppercase tracking-widest text-xs">Past Whispers</h3>
                <span className="text-[10px] font-bold text-gray-400">{entries.length} Logs</span>
              </div>
              <div className="space-y-4 pb-8">
                {[...entries].reverse().map((entry) => {
                  const config = MOODS[entry.mood];
                  const isExpanded = expandedNoteId === entry.id;
                  return (
                    <div 
                      key={entry.id} 
                      className={`group bg-white rounded-3xl p-5 shadow-sm hover:shadow-md transition-all border border-pink-50/50 relative overflow-hidden ${isExpanded ? 'ring-2 ring-pink-100' : ''}`}
                    >
                      <div className="flex items-start gap-4">
                        <div 
                          className={`w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-2xl ${config.bgColor} text-3xl shadow-inner cursor-pointer hover:scale-105 transition-transform`}
                          onClick={() => setExpandedNoteId(isExpanded ? null : entry.id)}
                        >
                          {config.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <div>
                              <span className="font-black text-gray-800 block text-lg leading-tight">{config.label}</span>
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                                {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <button 
                              onClick={() => setShowDeleteConfirm(entry.id)}
                              className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-400 transition-all"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          <div 
                            className={`text-gray-500 text-sm mt-2 transition-all cursor-pointer ${isExpanded ? '' : 'line-clamp-2 italic'}`}
                            onClick={() => setExpandedNoteId(isExpanded ? null : entry.id)}
                          >
                            {entry.note || <span className="text-gray-200">Silence is golden.</span>}
                          </div>
                        </div>
                      </div>

                      {/* Delete Modal Overlay */}
                      {showDeleteConfirm === entry.id && (
                        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 text-center animate-in fade-in zoom-in duration-200">
                          <p className="text-sm font-black text-gray-800 mb-3">Forget this memory?</p>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setShowDeleteConfirm(null)}
                              className="px-4 py-2 bg-gray-100 text-gray-500 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors"
                            >
                              No, keep
                            </button>
                            <button 
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="px-4 py-2 bg-red-400 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-red-500 transition-colors shadow-lg shadow-red-200"
                            >
                              Yes, delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {entries.length === 0 && (
                  <div className="text-center py-20 animate-pulse">
                    <div className="text-6xl mb-4">🎈</div>
                    <div className="text-gray-400 text-sm font-medium">Your journal is currently empty.</div>
                    <div className="text-pink-300 text-[10px] font-black uppercase mt-2 tracking-widest">A fresh start awaits!</div>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {currentView === 'calendar' && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
            <MoodCalendar entries={entries} />
            <div className="mt-8 bg-white/50 backdrop-blur p-6 rounded-[2rem] border border-white">
               <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">Summary of Vibes</h4>
               <div className="flex justify-around items-center">
                  <div className="text-center">
                    <div className="text-2xl font-black text-pink-500">{entries.length}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Total Logs</div>
                  </div>
                  <div className="w-px h-8 bg-gray-100" />
                  <div className="text-center">
                    <div className="text-2xl font-black text-pink-500">{streak}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Current Streak</div>
                  </div>
                  <div className="w-px h-8 bg-gray-100" />
                  <div className="text-center">
                    <div className="text-2xl font-black text-pink-500">
                      {entries.length > 0 ? (entries.filter(e => e.mood === MoodType.HAPPY || e.mood === MoodType.ECSTATIC).length / entries.length * 100).toFixed(0) : 0}%
                    </div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Paws-itivity</div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white/50 p-2.5 flex items-center justify-between z-50">
        <button
          onClick={() => setCurrentView('history')}
          className={`group flex-1 py-3.5 rounded-[1.8rem] flex flex-col items-center transition-all duration-500 ${currentView === 'history' ? 'bg-pink-500 text-white shadow-lg shadow-pink-200' : 'text-gray-300 hover:text-pink-300'}`}
        >
          <span className={`text-xl transition-transform duration-500 ${currentView === 'history' ? 'scale-110 -translate-y-0.5' : 'group-hover:scale-110'}`}>📊</span>
          <span className="text-[9px] font-black uppercase tracking-widest mt-1">Logs</span>
        </button>
        
        <button
          onClick={() => setCurrentView('today')}
          className={`group flex-1 py-3.5 rounded-[1.8rem] flex flex-col items-center transition-all duration-500 ${currentView === 'today' ? 'bg-pink-500 text-white shadow-lg shadow-pink-200' : 'text-gray-300 hover:text-pink-300'}`}
        >
          <span className={`text-xl transition-transform duration-500 ${currentView === 'today' ? 'scale-110 -translate-y-0.5' : 'group-hover:scale-110'}`}>✍️</span>
          <span className="text-[9px] font-black uppercase tracking-widest mt-1">Today</span>
        </button>

        <button
          onClick={() => setCurrentView('calendar')}
          className={`group flex-1 py-3.5 rounded-[1.8rem] flex flex-col items-center transition-all duration-500 ${currentView === 'calendar' ? 'bg-pink-500 text-white shadow-lg shadow-pink-200' : 'text-gray-300 hover:text-pink-300'}`}
        >
          <span className={`text-xl transition-transform duration-500 ${currentView === 'calendar' ? 'scale-110 -translate-y-0.5' : 'group-hover:scale-110'}`}>📅</span>
          <span className="text-[9px] font-black uppercase tracking-widest mt-1">Moods</span>
        </button>
      </nav>
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
