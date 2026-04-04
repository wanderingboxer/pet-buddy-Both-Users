
import React, { useState, useEffect } from 'react';
import { db } from '../store';
import { Pet, Species, Gender } from '../types';

const PetsList: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form State for Adding
  const [formData, setFormData] = useState({
    name: '',
    species: Species.DOG,
    breed: '',
    age: 0,
    sex: Gender.MALE,
    weight: 0
  });

  useEffect(() => {
    setPets(db.getPets());
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newPet: Pet = {
      ...formData,
      id: Date.now().toString(),
      avatar: `https://picsum.photos/seed/${formData.name}/200`,
      userId: 'user1' // This will be overwritten by store with actual current user
    };
    db.addPet(newPet);
    setPets(db.getPets());
    setIsAdding(false);
    // Reset form
    setFormData({
      name: '',
      species: Species.DOG,
      breed: '',
      age: 0,
      sex: Gender.MALE,
      weight: 0
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPet) {
      db.updatePet(editingPet);
      setPets(db.getPets());
      setEditingPet(null);
    }
  };

  const handleDelete = () => {
    if (editingPet) {
      db.deletePet(editingPet.id);
      setPets(db.getPets());
      setEditingPet(null);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Buddies 🐾</h1>
          <p className="text-slate-500 font-medium mt-1">Manage profiles and vital stats.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-slate-900 text-white px-5 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
        >
          {isAdding ? <span>✕ Cancel</span> : <span>+ New Pet</span>}
        </button>
      </header>

      {/* Add Pet Form */}
      {isAdding && (
        <form onSubmit={handleAdd} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6 animate-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Name</label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all outline-none"
                placeholder="Pet's name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Species</label>
              <select 
                value={formData.species}
                onChange={e => setFormData({...formData, species: e.target.value as Species})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none"
              >
                <option value={Species.DOG}>Dog</option>
                <option value={Species.CAT}>Cat</option>
                <option value={Species.OTHER}>Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Breed</label>
              <input 
                type="text" 
                value={formData.breed}
                onChange={e => setFormData({...formData, breed: e.target.value})}
                placeholder="e.g. Beagle, Indie, Persian"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Age (Yrs)</label>
                <input 
                  type="number" 
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Weight (Kg)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={formData.weight}
                  onChange={e => setFormData({...formData, weight: parseFloat(e.target.value)})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="bg-orange-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-600 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Add Buddy to Family
            </button>
          </div>
        </form>
      )}

      {/* Pet List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pets.map(pet => (
          <div key={pet.id} className="group bg-white rounded-3xl border border-slate-100 p-6 flex gap-6 items-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
            <div className="relative">
              <img src={pet.avatar} className="w-24 h-24 rounded-2xl object-cover shadow-md" />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center text-lg shadow-sm">
                {pet.species === Species.DOG ? '🐶' : pet.species === Species.CAT ? '🐱' : '🐰'}
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-slate-800 mb-1">{pet.name}</h3>
              <p className="text-slate-500 text-sm font-medium mb-4">{pet.breed}</p>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-50 border border-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase tracking-wider">{pet.sex}</span>
                <span className="px-3 py-1 bg-slate-50 border border-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase tracking-wider">{pet.weight} KG</span>
              </div>
            </div>
            <button 
              onClick={() => {
                setEditingPet(pet);
                setShowDeleteConfirm(false);
              }}
              className="w-10 h-10 rounded-full bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white flex items-center justify-center transition-colors"
            >
              ⚙️
            </button>
          </div>
        ))}
      </div>

      {/* Manage Pet Modal */}
      {editingPet && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">Manage Profile: {editingPet.name}</h3>
              <button onClick={() => setEditingPet(null)} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800">✕</button>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Weight (kg)</label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={editingPet.weight}
                      onChange={e => setEditingPet({...editingPet, weight: parseFloat(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-slate-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Age (yrs)</label>
                    <input 
                      type="number" 
                      value={editingPet.age}
                      onChange={e => setEditingPet({...editingPet, age: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-slate-200 outline-none"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800">
                  Update Details
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-3">Danger Zone</h4>
                {!showDeleteConfirm ? (
                  <button 
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full py-3 rounded-xl border border-rose-100 text-rose-600 font-bold text-sm hover:bg-rose-50 transition-colors"
                  >
                    Remove {editingPet.name} from Family
                  </button>
                ) : (
                  <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-sm font-bold text-rose-800 mb-1">Are you absolutely sure?</p>
                    <p className="text-xs text-rose-600 mb-3">This action cannot be undone.</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 py-2 bg-white border border-rose-200 text-rose-600 rounded-lg text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleDelete}
                        className="flex-1 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 shadow-md"
                      >
                        Yes, Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetsList;
