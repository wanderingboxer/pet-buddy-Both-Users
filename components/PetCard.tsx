
import React from 'react';
import { Pet } from '../types';

interface PetCardProps {
  pet: Pet;
  onClick?: () => void;
  careScore?: number;
}

const PetCard: React.FC<PetCardProps> = ({ pet, onClick, careScore = 85 }) => {
  const getStatusColor = (score: number) => {
    if (score >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-100';
    if (score >= 70) return 'text-amber-700 bg-amber-50 border-amber-100';
    return 'text-rose-700 bg-rose-50 border-rose-100';
  };

  return (
    <div 
      onClick={onClick}
      className="group relative bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative flex items-center gap-5">
        <div className="relative">
          <img 
            src={pet.avatar} 
            alt={pet.name} 
            className="w-20 h-20 rounded-2xl object-cover shadow-sm ring-4 ring-white group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm">
            <div className={`w-3 h-3 rounded-full ${careScore > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-bold text-slate-800 text-xl tracking-tight truncate pr-2">{pet.name}</h3>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getStatusColor(careScore)}`}>
              {careScore}% Wellness
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium truncate">{pet.breed}</p>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
            <span>{pet.age} yrs</span>
            <span className="w-1 h-1 rounded-full bg-slate-300" />
            <span>{pet.sex}</span>
          </div>
        </div>
      </div>
      
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="bg-slate-50/50 rounded-2xl p-3 text-center border border-slate-100 group-hover:border-orange-100 group-hover:bg-orange-50/30 transition-colors">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Weight</p>
          <p className="text-sm font-bold text-slate-700">{pet.weight} kg</p>
        </div>
        <div className="bg-slate-50/50 rounded-2xl p-3 text-center border border-slate-100 group-hover:border-orange-100 group-hover:bg-orange-50/30 transition-colors">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Vaccine</p>
          <p className="text-sm font-bold text-orange-600">15 Oct</p>
        </div>
      </div>
    </div>
  );
};

export default PetCard;
