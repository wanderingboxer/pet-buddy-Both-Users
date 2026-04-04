
import React, { useEffect, useState } from 'react';
import { db } from '../store';
import { Pet, Tip } from '../types';

const HealthTips: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [activePet, setActivePet] = useState<Pet | null>(null);
  const [tips, setTips] = useState<Tip[]>([]);

  useEffect(() => {
    const loadedPets = db.getPets();
    setPets(loadedPets);
    if (loadedPets.length > 0) {
      setActivePet(loadedPets[0]);
    }
  }, []);

  useEffect(() => {
    if (activePet) {
      setTips(db.getRelevantTips(activePet));
    }
  }, [activePet]);

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'Nutrition': return 'bg-green-100 text-green-700';
      case 'Senior Care': return 'bg-purple-100 text-purple-700';
      case 'Behavior': return 'bg-blue-100 text-blue-700';
      default: return 'bg-orange-100 text-orange-700';
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Daily Advice 💡</h1>
        <p className="text-slate-500 font-medium mt-1">Vet-approved tips curated for your pet.</p>
      </header>

      {/* Pet Selector */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {pets.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePet(p)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
              activePet?.id === p.id 
                ? 'bg-slate-900 text-white border-slate-900 shadow-lg' 
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <img src={p.avatar} className="w-5 h-5 rounded-full object-cover" />
            <span className="text-xs font-bold">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {tips.map((tip, index) => (
          <div key={tip.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow animate-in slide-in-from-bottom-2 duration-500" style={{animationDelay: `${index * 100}ms`}}>
            <div className="flex justify-between items-start mb-3">
              <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getCategoryColor(tip.category)}`}>
                {tip.category}
              </span>
              <span className="text-xl">
                {tip.category === 'Nutrition' ? '🥦' : tip.category === 'Senior Care' ? '👴' : '🩺'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">{tip.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{tip.content}</p>
          </div>
        ))}
        {tips.length === 0 && (
          <div className="text-center py-10 text-slate-400">
            <p>Select a pet to see specific advice.</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
        <h3 className="font-bold text-blue-900 mb-2">Have a specific worry?</h3>
        <p className="text-sm text-blue-700 mb-4">Our AI assistant is trained on veterinary handbooks to help you.</p>
        <button className="bg-blue-600 text-white w-full py-3 rounded-xl font-bold text-sm shadow-md">Ask AI Chat</button>
      </div>
    </div>
  );
};

export default HealthTips;
