
import React from 'react';

const VetDirectory: React.FC = () => {
  const clinics = [
    { id: '1', name: 'Happy Paws Clinic', area: 'Andheri West', city: 'Mumbai', specialization: 'Multi-speciality', phone: '+91 9876543210' },
    { id: '2', name: 'The Pet Clinic', area: 'Koramangala', city: 'Bangalore', specialization: 'Emergency & Trauma', phone: '+91 8012345678' },
    { id: '3', name: 'Dr. Chawla Hospital', area: 'South Ext', city: 'Delhi', specialization: 'Surgical Care', phone: '+91 1122334455' },
    { id: '4', name: 'Wagging Tails', area: 'Banjara Hills', city: 'Hyderabad', specialization: 'Dermatology', phone: '+91 4055667788' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Find a Vet 🏥</h1>
        <p className="text-slate-500 font-medium mt-1">Trusted clinics in your city.</p>
      </header>

      <div className="relative group">
        <input 
          type="text" 
          placeholder="Search by city or area..." 
          className="w-full bg-white border border-slate-200 rounded-3xl px-12 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm group-hover:shadow-md"
        />
        <span className="absolute left-5 top-4 text-slate-400 text-lg">🔍</span>
      </div>

      <div className="space-y-4">
        {clinics.map(clinic => (
          <div key={clinic.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{clinic.name}</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">{clinic.area}, {clinic.city}</p>
              </div>
              <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border border-emerald-100">Open 24/7</span>
            </div>
            
            <div className="bg-slate-50 px-3 py-2 rounded-xl inline-block mb-4">
               <p className="text-xs text-slate-600 font-bold">✨ {clinic.specialization}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button className="bg-slate-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                Call Now
              </button>
              <button className="bg-white border border-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors">
                Get Directions
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VetDirectory;
