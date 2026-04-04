
import React, { useState, useEffect } from 'react';
import { db } from '../store';
import { Pet, Reminder, Tip } from '../types';
import PetCard from '../components/PetCard';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [dailyTip, setDailyTip] = useState<Tip | null>(null);
  
  // Modal State
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedPetId, setSelectedPetId] = useState('');
  const [dates, setDates] = useState<string[]>([new Date().toISOString().split('T')[0]]);

  useEffect(() => {
    const loadedPets = db.getPets();
    setPets(loadedPets);
    setReminders(db.getReminders().filter(r => r.status === 'PENDING').slice(0, 3));
    
    // Get a random tip relevant to the first pet
    if (loadedPets.length > 0) {
      const tips = db.getRelevantTips(loadedPets[0]);
      if (tips.length > 0) setDailyTip(tips[0]);
    }
  }, []);

  const handleComplete = (id: string) => {
    db.markReminderDone(id);
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const addDateRow = () => {
    const lastDate = new Date(dates[dates.length - 1]);
    lastDate.setDate(lastDate.getDate() + 15); // Default suggested increment
    setDates([...dates, lastDate.toISOString().split('T')[0]]);
  };

  const removeDateRow = (index: number) => {
    setDates(dates.filter((_, i) => i !== index));
  };

  const handleDateChange = (index: number, val: string) => {
    const newDates = [...dates];
    newDates[index] = val;
    setDates(newDates);
  };

  const saveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !newTaskTitle) return;

    // Create a reminder for EACH date in the chain
    dates.forEach((dateStr) => {
      const newReminder: Reminder = {
        id: Date.now().toString() + Math.random(),
        petId: selectedPetId,
        title: newTaskTitle,
        type: 'MEDICATION', // Defaulting to meds for this quick add
        dueAt: dateStr,
        status: 'PENDING'
      };
      db.addReminder(newReminder);
    });

    // Refresh local list
    setReminders(db.getReminders().filter(r => r.status === 'PENDING').sort((a,b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()).slice(0, 3));
    
    // Reset and close
    setIsScheduleOpen(false);
    setDates([new Date().toISOString().split('T')[0]]);
    setNewTaskTitle('');
  };

  const StatCard = ({ label, value, icon, colorClass, bgClass }: any) => (
    <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${bgClass} ${colorClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-extrabold text-slate-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex justify-between items-end pb-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Hello, John 👋</h1>
          <p className="text-slate-500 font-medium mt-1">Your buddies are doing great today.</p>
        </div>
        <Link 
          to="/vets" 
          className="hidden md:flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-full text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
        >
          <span>🏥</span> Find a Vet
        </Link>
      </header>

      {/* Stats Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          label="Total Pets" 
          value={pets.length} 
          icon="🐾" 
          colorClass="text-blue-600" 
          bgClass="bg-blue-50"
        />
        <StatCard 
          label="Pending Tasks" 
          value={reminders.length} 
          icon="🔔" 
          colorClass="text-orange-600" 
          bgClass="bg-orange-50"
        />
        <StatCard 
          label="Wellness Score" 
          value="Good" 
          icon="✨" 
          colorClass="text-emerald-600" 
          bgClass="bg-emerald-50"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-8">
           {/* Pet Selection */}
          <section>
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                Your Buddies <span className="text-slate-300 text-sm font-normal">({pets.length})</span>
              </h2>
              <Link to="/pets" className="text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors bg-orange-50 px-3 py-1 rounded-lg">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {pets.map(pet => (
                <PetCard key={pet.id} pet={pet} />
              ))}
              <Link 
                to="/pets" 
                className="group relative flex flex-col items-center justify-center p-6 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-white hover:border-orange-300 hover:shadow-lg transition-all duration-300 min-h-[160px]"
              >
                <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center mb-2 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all text-slate-400">
                  <span className="text-xl font-light">+</span>
                </div>
                <span className="text-sm font-bold text-slate-500 group-hover:text-orange-600 transition-colors">Add Pet</span>
              </Link>
            </div>
          </section>

          {/* Quick Actions / Reminders */}
          <section className="bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6 relative">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span>📅</span> Upcoming Schedule
              </h2>
              <button 
                onClick={() => {
                  if (pets.length > 0) setSelectedPetId(pets[0].id);
                  setIsScheduleOpen(true);
                }}
                className="flex items-center gap-1.5 bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-700 transition-colors shadow-lg shadow-slate-900/10"
              >
                <span>+</span> Schedule
              </button>
            </div>

            {reminders.length > 0 ? (
              <div className="space-y-3">
                {reminders.map(r => (
                  <div key={r.id} className="group flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm ${r.type === 'VACCINE' ? 'bg-purple-100 text-purple-600' : 'bg-amber-100 text-amber-600'}`}>
                        {r.type === 'VACCINE' ? '💉' : '💊'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{r.title}</p>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Due: {new Date(r.dueAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleComplete(r.id)}
                      className="opacity-0 group-hover:opacity-100 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 hover:text-green-600 hover:border-green-200 shadow-sm transition-all transform active:scale-95"
                    >
                      Mark Done
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <span className="text-4xl block mb-2 opacity-50">😴</span>
                <p className="text-slate-500 text-sm font-medium">All clear! Add a task to get started.</p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Daily Tip Card */}
          {dailyTip && (
             <section className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
               <div className="flex justify-between items-start mb-4">
                 <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">Daily Advice</span>
                 <span className="text-2xl">💡</span>
               </div>
               <h3 className="font-bold text-lg mb-2">{dailyTip.title}</h3>
               <p className="text-sm opacity-90 leading-relaxed mb-4 line-clamp-3">{dailyTip.content}</p>
               <Link to="/tips" className="inline-block bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors">
                 Read More Tips
               </Link>
             </section>
          )}

          {/* Promo banner */}
          <section className="bg-gradient-to-br from-orange-400 to-rose-500 rounded-3xl p-6 text-white shadow-lg shadow-orange-500/20 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
            <div>
              <span className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3">AI Feature</span>
              <h3 className="font-extrabold text-2xl mb-2 leading-tight">Health Scan</h3>
              <p className="text-sm opacity-90 mb-6 font-medium leading-relaxed">Upload a prescription or lab report and let our AI summarize it.</p>
            </div>
            <Link to="/records" className="w-full bg-white text-orange-600 py-3 rounded-xl text-sm font-bold text-center shadow-md hover:bg-orange-50 transition-colors">
              Try AI Scan ✨
            </Link>
          </section>
        </div>
      </div>

      {/* Smart Schedule Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">Add Smart Schedule 📅</h3>
              <button onClick={() => setIsScheduleOpen(false)} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800">✕</button>
            </div>
            <form onSubmit={saveSchedule} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">For Buddy</label>
                <select 
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Task Title</label>
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Deworming, Anti-tick, Vet Visit"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule Chain</label>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-bold">Great for multi-dose meds!</span>
                </div>
                
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2 no-scrollbar">
                  {dates.map((date, index) => (
                    <div key={index} className="flex gap-2 items-center animate-in slide-in-from-left-2 duration-300">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">
                        {index + 1}
                      </div>
                      <input 
                        type="date" 
                        value={date}
                        onChange={(e) => handleDateChange(index, e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors"
                        required
                      />
                      {index > 0 && (
                        <button 
                          type="button" 
                          onClick={() => removeDateRow(index)}
                          className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                <button 
                  type="button" 
                  onClick={addDateRow}
                  className="text-xs font-bold text-orange-600 flex items-center gap-1 hover:text-orange-700 mt-2"
                >
                  <span>+</span> Add Follow-up Dose/Date
                </button>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsScheduleOpen(false)}
                  className="flex-1 py-3 text-slate-500 font-bold text-sm hover:bg-slate-50 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
