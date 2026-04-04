
import React, { useState, useEffect } from 'react';
import { db } from '../store';
import { HealthRecord, Pet, RecordType } from '../types';

const HealthVault: React.FC = () => {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [petId, setPetId] = useState('');
  const [type, setType] = useState<RecordType>(RecordType.PRESCRIPTION);
  const [clinic, setClinic] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setPets(db.getPets());
    setRecords(db.getRecords());
  }, []);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petId) return;

    const newRecord: HealthRecord = {
      id: Date.now().toString(),
      petId,
      type,
      date,
      clinic,
      fileUrl: `https://picsum.photos/seed/${Date.now()}/400/600`, // Placeholder
      events: []
    };

    db.addRecord(newRecord);
    setRecords(prev => [newRecord, ...prev]);
    setIsAdding(false);
    // Reset form
    setPetId('');
    setClinic('');
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Health Vault 📁</h1>
          <p className="text-slate-500 font-medium mt-1">Organize all your pet's medical documents.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-orange-500 text-white px-5 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-orange-500/20 hover:bg-orange-600 hover:shadow-xl transition-all"
        >
          {isAdding ? 'Cancel' : '+ Upload Record'}
        </button>
      </header>

      {isAdding && (
        <form onSubmit={handleUpload} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6 animate-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Buddy</label>
              <select 
                value={petId}
                onChange={(e) => setPetId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                required
              >
                <option value="">Select Pet</option>
                {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Record Type</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as RecordType)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                {Object.values(RecordType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Clinic / Vet Name</label>
              <input 
                type="text"
                value={clinic}
                onChange={(e) => setClinic(e.target.value)}
                placeholder="e.g. Dr. Kapoor's Clinic"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date</label>
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Document File</label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
              <input 
                type="file"
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <span className="text-3xl mb-2">📄</span>
                <span className="text-sm font-bold text-slate-600">Click to upload image or PDF</span>
                <span className="text-xs text-slate-400 mt-1">Max file size 5MB</span>
              </label>
            </div>
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg">
            Save Document
          </button>
        </form>
      )}

      {/* Record Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {records.length > 0 ? records.map(record => {
          const pet = pets.find(p => p.id === record.petId);
          return (
            <div key={record.id} className="group bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img src={record.fileUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold text-slate-800 shadow-sm uppercase tracking-wider">
                  {record.type}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <img src={pet?.avatar} className="w-6 h-6 rounded-full border border-white shadow-sm" />
                  <span className="text-xs font-bold text-slate-600">{pet?.name}</span>
                </div>
                <h3 className="font-bold text-base text-slate-800 line-clamp-1 mb-1">{record.clinic || 'General Checkup'}</h3>
                <p className="text-xs text-slate-400 font-medium mb-4">{new Date(record.date).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
                <button className="w-full py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all">
                  View Document
                </button>
              </div>
            </div>
          );
        }) : (
          <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-4xl mb-4">📄</div>
            <p className="text-lg font-bold text-slate-800">No records yet</p>
            <p className="text-sm text-slate-500">Upload prescriptions to keep them safe.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthVault;
