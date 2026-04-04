import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Pet, Species, Gender } from '../../types';
import { PawPrint, Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { clsx } from 'clsx';

const SPECIES_EMOJI: Record<string, string> = { Dog: '🐶', Cat: '🐱', Other: '🐾' };

interface PetFormData {
    name: string;
    species: Species;
    breed: string;
    age: string;
    sex: Gender;
    weight: string;
    avatar: string;
    knownAllergies: string;
    chronicConditions: string;
}

const DEFAULT_FORM: PetFormData = {
    name: '', species: 'Dog', breed: '', age: '', sex: 'Male', weight: '',
    avatar: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400',
    knownAllergies: '', chronicConditions: ''
};

const AVATAR_PRESETS: Record<string, string[]> = {
    Dog: [
        'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1568572933382-74d440642117?auto=format&fit=crop&q=80&w=400',
    ],
    Cat: [
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=400',
        'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&q=80&w=400',
    ],
    Other: [
        'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&q=80&w=400',
    ],
};

export const Pets = () => {
    const { user } = useAuthStore();
    const [pets, setPets] = useState<Pet[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPet, setEditingPet] = useState<Pet | null>(null);
    const [form, setForm] = useState<PetFormData>(DEFAULT_FORM);
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user) return;
        api.getPetsByOwner(user.id).then(p => { setPets(p); setLoading(false); });
    }, [user]);

    const openAdd = () => { setEditingPet(null); setForm(DEFAULT_FORM); setShowModal(true); };
    const openEdit = (pet: Pet) => {
        setEditingPet(pet);
        setForm({
            name: pet.name, species: pet.species, breed: pet.breed,
            age: String(pet.age), sex: pet.sex, weight: String(pet.weight),
            avatar: pet.avatar,
            knownAllergies: (pet.knownAllergies || []).join(', '),
            chronicConditions: (pet.chronicConditions || []).join(', '),
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!user || !form.name || !form.breed || !form.age) return;
        setSaving(true);
        const petData = {
            ownerUserId: user.id,
            name: form.name,
            species: form.species,
            breed: form.breed,
            age: Number(form.age),
            sex: form.sex,
            weight: Number(form.weight) || 0,
            avatar: form.avatar,
            knownAllergies: form.knownAllergies.split(',').map(s => s.trim()).filter(Boolean),
            chronicConditions: form.chronicConditions.split(',').map(s => s.trim()).filter(Boolean),
        };

        try {
            if (editingPet) {
                // In-memory update
                const updated = { ...editingPet, ...petData };
                setPets(prev => prev.map(p => p.id === editingPet.id ? updated : p));
            } else {
                const newPet = await api.createPet(petData);
                setPets(prev => [...prev, newPet]);
            }
            setShowModal(false);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (petId: string) => {
        setPets(prev => prev.filter(p => p.id !== petId));
        setDeleteConfirm(null);
    };

    const filtered = pets.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.breed.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">My Pets</h1>
                    <p className="text-slate-500 text-sm mt-1">{pets.length} pet{pets.length !== 1 ? 's' : ''} registered</p>
                </div>
                <button onClick={openAdd}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-orange-200 transition-all">
                    <Plus size={18} /> Add Pet
                </button>
            </div>

            {/* Search */}
            {pets.length > 2 && (
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or breed..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none text-sm" />
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
                </div>
            ) : filtered.length === 0 && pets.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12 text-center">
                    <span className="text-6xl block mb-4">🐾</span>
                    <h3 className="text-lg font-bold text-slate-700">No pets yet</h3>
                    <p className="text-slate-500 mt-1 mb-6">Add your first pet to start tracking their health.</p>
                    <button onClick={openAdd} className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold">Add a Pet</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filtered.map(pet => (
                        <div key={pet.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all">
                            <div className="relative">
                                <img src={pet.avatar} alt={pet.name} className="w-full h-40 object-cover" />
                                <div className="absolute top-3 right-3 flex gap-2">
                                    <button onClick={() => openEdit(pet)} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center shadow hover:bg-white transition-colors">
                                        <Pencil size={14} className="text-slate-600" />
                                    </button>
                                    <button onClick={() => setDeleteConfirm(pet.id)} className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center shadow hover:bg-red-50 transition-colors">
                                        <Trash2 size={14} className="text-rose-500" />
                                    </button>
                                </div>
                                {pet.primaryClinicId && (
                                    <span className="absolute bottom-3 left-3 text-xs px-2 py-1 bg-emerald-500 text-white rounded-full font-medium shadow">
                                        ✓ Primary Clinic Set
                                    </span>
                                )}
                            </div>
                            <div className="p-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xl">{SPECIES_EMOJI[pet.species]}</span>
                                    <h3 className="text-lg font-bold text-slate-800">{pet.name}</h3>
                                </div>
                                <p className="text-slate-500 text-sm">{pet.breed} · {pet.sex}</p>
                                <div className="flex gap-4 mt-3 text-sm">
                                    <div className="text-center">
                                        <p className="font-bold text-slate-800">{pet.age}</p>
                                        <p className="text-slate-400 text-xs">Years</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold text-slate-800">{pet.weight}</p>
                                        <p className="text-slate-400 text-xs">kg</p>
                                    </div>
                                </div>
                                {(pet.knownAllergies?.length ?? 0) > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {pet.knownAllergies!.map(a => (
                                            <span key={a} className="text-xs px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full border border-rose-100">⚠ {a}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between rounded-t-3xl">
                            <h2 className="text-xl font-bold text-slate-800">{editingPet ? 'Edit Pet' : 'Add New Pet'}</h2>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Avatar Preview & Presets */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Photo</label>
                                <img src={form.avatar} alt="preview" className="w-full h-32 object-cover rounded-xl mb-2 border border-slate-200" />
                                <div className="flex gap-2 flex-wrap">
                                    {(AVATAR_PRESETS[form.species] || []).map((url, i) => (
                                        <img key={i} src={url} onClick={() => setForm(f => ({ ...f, avatar: url }))}
                                            className={clsx("w-12 h-12 rounded-lg object-cover cursor-pointer border-2 transition-all", form.avatar === url ? 'border-orange-500 shadow-md' : 'border-slate-200')} />
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                        placeholder="e.g., Sheru" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Species *</label>
                                    <select value={form.species} onChange={e => setForm(f => ({ ...f, species: e.target.value as Species }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none bg-white">
                                        <option>Dog</option><option>Cat</option><option>Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Sex *</label>
                                    <select value={form.sex} onChange={e => setForm(f => ({ ...f, sex: e.target.value as Gender }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none bg-white">
                                        <option>Male</option><option>Female</option>
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Breed *</label>
                                    <input value={form.breed} onChange={e => setForm(f => ({ ...f, breed: e.target.value }))}
                                        placeholder="e.g., Labrador Retriever" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Age (years)</label>
                                    <input type="number" min="0" max="30" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg)</label>
                                    <input type="number" min="0" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Known Allergies</label>
                                    <input value={form.knownAllergies} onChange={e => setForm(f => ({ ...f, knownAllergies: e.target.value }))}
                                        placeholder="e.g., Chicken, Dust (comma-separated)" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none text-sm" />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Chronic Conditions</label>
                                    <input value={form.chronicConditions} onChange={e => setForm(f => ({ ...f, chronicConditions: e.target.value }))}
                                        placeholder="e.g., Arthritis, Diabetes (comma-separated)" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none text-sm" />
                                </div>
                            </div>

                            <button onClick={handleSave} disabled={saving || !form.name || !form.breed}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-200 transition-all">
                                {saving ? 'Saving...' : editingPet ? 'Save Changes' : 'Add Pet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Remove pet?</h3>
                        <p className="text-slate-500 text-sm mb-6">This will remove the pet and all linked reminders. Health records will be preserved.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                            <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700">Remove</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
