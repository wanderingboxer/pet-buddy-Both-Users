
import React from 'react';

const Adoption: React.FC = () => {
  const listings = [
    { id: '1', name: 'Bruno', breed: 'Golden Retriever Mix', age: '2 months', city: 'Mumbai', img: 'https://picsum.photos/seed/bruno/300/300' },
    { id: '2', name: 'Luna', breed: 'Indie', age: '1 year', city: 'Pune', img: 'https://picsum.photos/seed/luna/300/300' },
    { id: '3', name: 'Milo', breed: 'Kitten', age: '3 months', city: 'Bangalore', img: 'https://picsum.photos/seed/milo/300/300' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Find a Forever Home ❤️</h1>
        <p className="text-slate-500 font-medium mt-1">Give a second chance to these beautiful souls.</p>
      </header>

      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {['All', 'Dogs', 'Cats', 'Mumbai', 'Delhi', 'Bangalore'].map(filter => (
          <button key={filter} className="flex-shrink-0 px-6 py-2 bg-white border border-slate-200 rounded-full text-sm font-bold text-slate-600 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all duration-300">
            {filter}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map(p => (
          <div key={p.id} className="group bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="h-48 overflow-hidden relative">
              <img src={p.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
                {p.city}
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-slate-800">{p.name}</h3>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Available</span>
              </div>
              <p className="text-sm text-slate-500 font-medium mb-1">{p.breed}</p>
              <p className="text-xs text-slate-400 font-medium mb-6">{p.age} old</p>
              
              <div className="flex gap-3">
                <button className="flex-1 bg-slate-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20">
                  Inquire Now
                </button>
                <button className="w-12 flex items-center justify-center border border-slate-200 rounded-xl hover:bg-rose-50 hover:border-rose-200 hover:text-rose-500 transition-colors text-lg">
                  🤍
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="text-xl text-emerald-900 font-bold mb-2">List a Pet for Adoption?</h4>
          <p className="text-emerald-700 text-sm font-medium">Help find a home for a rescue or a foster pet. It's free.</p>
        </div>
        <button className="bg-emerald-600 text-white px-8 py-3 rounded-xl text-sm font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-colors whitespace-nowrap">
          Get Started
        </button>
      </div>
    </div>
  );
};

export default Adoption;
