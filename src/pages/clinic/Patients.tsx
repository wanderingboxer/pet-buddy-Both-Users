import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Pet, HealthRecord, Clinic } from '../../types';
import { Search, ChevronDown, ChevronUp, Sparkles, AlertTriangle, PawPrint, FileText } from 'lucide-react';
import { aiService } from '../../services/ai';

export const ClinicPatients = () => {
    const { user } = useAuthStore();
    const [patients, setPatients] = useState<Pet[]>([]);
    const [records, setRecords] = useState<Record<string, HealthRecord[]>>({});
    const [loading, setLoading] = useState(true);
    const [expandedPet, setExpandedPet] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [generatingAI, setGeneratingAI] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const clinic = await api.getClinicByOwnerId(user.id);
            if (clinic) {
                const pets = await api.getPetsByClinic(clinic.id);
                setPatients(pets);
            }
            setLoading(false);
        };
        load();
    }, [user]);

    const loadRecords = async (petId: string) => {
        if (records[petId]) return;
        const recs = await api.getHealthRecords(petId);
        setRecords(prev => ({ ...prev, [petId]: recs }));
    };

    const togglePet = async (petId: string) => {
        if (expandedPet === petId) {
            setExpandedPet(null);
        } else {
            setExpandedPet(petId);
            await loadRecords(petId);
        }
    };

    const generateEmergencySnapshot = async (pet: Pet) => {
        const petRecords = records[pet.id] || [];
        setGeneratingAI(pet.id);
        try {
            const summary = await aiService.summarizeMedicalHistory(pet, petRecords);
            setPatients(prev => prev.map(p => p.id === pet.id ? { ...p, __aiSnapshot: summary } as any : p));
        } finally {
            setGeneratingAI(null);
        }
    };

    const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.breed.toLowerCase().includes(search.toLowerCase()) ||
        p.species.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
                    <p className="text-slate-500 text-sm mt-1">{patients.length} registered patients</p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search patients by name, species, or breed..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 outline-none" />
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" /></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <PawPrint className="mx-auto text-slate-300 mb-3" size={36} />
                    <p className="font-semibold text-slate-600">No patients found</p>
                    <p className="text-sm text-slate-400 mt-1">Patients appear here after registering or linking to your clinic.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(pet => {
                        const isExpanded = expandedPet === pet.id;
                        const petRecords = records[pet.id];
                        const aiSnapshot = (pet as any).__aiSnapshot;

                        return (
                            <div key={pet.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => togglePet(pet.id)}>
                                    <img src={pet.avatar} alt={pet.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-bold text-slate-800">{pet.name}</p>
                                            {(pet.knownAllergies?.length ?? 0) > 0 && (
                                                <span className="text-xs px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full border border-rose-100 font-medium">⚠ Allergies</span>
                                            )}
                                            {(pet.chronicConditions?.length ?? 0) > 0 && (
                                                <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full border border-amber-100 font-medium">Chronic</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-500">{pet.species} · {pet.breed} · {pet.age}y {pet.sex}</p>
                                        <p className="text-xs text-slate-400">{pet.weight} kg</p>
                                    </div>
                                    {isExpanded ? <ChevronUp size={18} className="text-slate-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
                                </div>

                                {isExpanded && (
                                    <div className="border-t border-slate-100 p-4 bg-slate-50/50 space-y-4">
                                        {/* Health flags */}
                                        {(pet.knownAllergies?.length ?? 0) > 0 && (
                                            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3">
                                                <p className="text-xs font-bold text-rose-600 mb-1 flex items-center gap-1"><AlertTriangle size={12} /> Known Allergies</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {pet.knownAllergies!.map(a => <span key={a} className="text-xs px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full">{a}</span>)}
                                                </div>
                                            </div>
                                        )}

                                        {/* AI Snapshot */}
                                        {aiSnapshot ? (
                                            <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                                                <p className="text-xs font-bold text-purple-600 mb-2 flex items-center gap-1"><Sparkles size={12} /> AI Emergency Snapshot</p>
                                                <p className="text-sm text-slate-700 leading-relaxed">{aiSnapshot}</p>
                                            </div>
                                        ) : (
                                            <button onClick={() => generateEmergencySnapshot(pet)} disabled={generatingAI === pet.id}
                                                className="flex items-center gap-2 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2.5 rounded-xl font-semibold disabled:opacity-70 shadow-sm">
                                                <Sparkles size={16} />
                                                {generatingAI === pet.id ? 'Generating...' : 'Generate Emergency Snapshot'}
                                            </button>
                                        )}

                                        {/* Health Records */}
                                        <div>
                                            <p className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-1"><FileText size={14} /> Health Records ({petRecords?.length || 0})</p>
                                            {petRecords && petRecords.length > 0 ? (
                                                <div className="space-y-2">
                                                    {petRecords.map(rec => (
                                                        <div key={rec.id} className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200 text-sm">
                                                            <div>
                                                                <p className="font-medium text-slate-700">{rec.title}</p>
                                                                <p className="text-xs text-slate-400">{new Date(rec.date).toLocaleDateString('en-IN')} · {rec.type}</p>
                                                            </div>
                                                            {rec.aiSummary && <span className="text-xs text-purple-600">🤖 AI</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400 italic">No records on file for this pet.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
