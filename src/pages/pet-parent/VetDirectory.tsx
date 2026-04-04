import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { useToast } from '../../components/Toast';
import { Clinic, Pet, PetClinicLink } from '../../types';
import { Stethoscope, Phone, Clock, AlertCircle, CheckCircle, Crown, Search, SlidersHorizontal, X } from 'lucide-react';
import { clsx } from 'clsx';

const CITIES = ['All Cities', 'Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Chennai', 'Hyderabad'];

export const VetDirectory = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [pets, setPets] = useState<Pet[]>([]);
    const [links, setLinks] = useState<PetClinicLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterCity, setFilterCity] = useState('All Cities');
    const [filter24x7, setFilter24x7] = useState(false);
    const [filterEmergency, setFilterEmergency] = useState(false);
    const [connectClinicId, setConnectClinicId] = useState<string | null>(null);
    const [selectedPetForLink, setSelectedPetForLink] = useState('');
    const [connecting, setConnecting] = useState(false);

    useEffect(() => {
        if (!user) return;
        Promise.all([
            api.getAllClinics(),
            api.getPetsByOwner(user.id),
            api.getPetClinicLinks(user.id),
        ]).then(([c, p, l]) => {
            setClinics(c);
            setPets(p);
            setLinks(l);
            if (p.length > 0) setSelectedPetForLink(p[0].id);
            setLoading(false);
        });
    }, [user]);

    const filtered = clinics.filter(c => {
        if (filterCity !== 'All Cities' && c.city !== filterCity) return false;
        if (filter24x7 && !c.is24x7) return false;
        if (filterEmergency && !c.hasEmergency) return false;
        return true;
    });

    const isConnected = (clinicId: string) => links.some(l => l.clinicId === clinicId);
    const isPrimary = (clinicId: string) => pets.some(p => p.primaryClinicId === clinicId);

    const handleConnect = async () => {
        if (!connectClinicId || !selectedPetForLink || !user) return;
        setConnecting(true);
        try {
            const newLink = await api.createPetClinicLink({
                petId: selectedPetForLink,
                clinicId: connectClinicId,
                relationshipType: 'visited',
            });
            setLinks(prev => [...prev, newLink]);
            setConnectClinicId(null);
            showToast('Connected to clinic successfully!');
        } finally {
            setConnecting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Find a Vet</h1>
                    <p className="text-slate-500 text-sm mt-1">{filtered.length} clinic{filtered.length !== 1 ? 's' : ''} on Pet Buddy</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm">
                    <SlidersHorizontal size={14} className="text-slate-400" />
                    <select value={filterCity} onChange={e => setFilterCity(e.target.value)}
                        className="outline-none bg-transparent text-slate-700 font-medium">
                        {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <button
                    onClick={() => setFilter24x7(!filter24x7)}
                    className={clsx("flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors",
                        filter24x7 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-400')}
                >
                    <Clock size={14} /> 24×7
                </button>
                <button
                    onClick={() => setFilterEmergency(!filterEmergency)}
                    className={clsx("flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors",
                        filterEmergency ? 'bg-rose-600 text-white border-rose-600' : 'bg-white border-slate-200 text-slate-600 hover:border-rose-400')}
                >
                    <AlertCircle size={14} /> Emergency
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-10 text-center">
                    <span className="text-4xl block mb-3">🏥</span>
                    <h3 className="font-bold text-slate-700">No clinics found</h3>
                    <p className="text-slate-500 text-sm mt-1">Try changing your filters.</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map(clinic => {
                        const connected = isConnected(clinic.id);
                        const primary = isPrimary(clinic.id);
                        return (
                            <div key={clinic.id} className={clsx(
                                "bg-white rounded-3xl border shadow-sm overflow-hidden transition-shadow hover:shadow-md",
                                primary ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-100'
                            )}>
                                {/* Cover image */}
                                <div className="h-32 bg-gradient-to-br from-emerald-100 to-teal-100 overflow-hidden relative">
                                    {clinic.images?.[0] && (
                                        <img src={clinic.images[0]} alt={clinic.name} className="w-full h-full object-cover" />
                                    )}
                                    <div className="absolute top-2 right-2 flex gap-1.5">
                                        {primary && (
                                            <span className="flex items-center gap-1 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                                <Crown size={10} /> Primary
                                            </span>
                                        )}
                                        {clinic.is24x7 && (
                                            <span className="bg-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-full">24×7</span>
                                        )}
                                        {clinic.hasEmergency && (
                                            <span className="bg-rose-600 text-white text-xs font-bold px-2 py-1 rounded-full">Emergency</span>
                                        )}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-slate-800 text-base">{clinic.name}</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">{clinic.area}, {clinic.city}</p>
                                    {clinic.description && (
                                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{clinic.description}</p>
                                    )}
                                    <div className="flex items-center justify-between mt-4">
                                        <a href={`tel:${clinic.phone}`}
                                            className="flex items-center gap-1.5 text-sm text-emerald-700 font-semibold hover:underline">
                                            <Phone size={14} /> {clinic.phone}
                                        </a>
                                        {connected ? (
                                            <span className="flex items-center gap-1 text-sm text-emerald-600 font-semibold">
                                                <CheckCircle size={16} /> Connected
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => setConnectClinicId(clinic.id)}
                                                disabled={pets.length === 0}
                                                className="text-sm bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl font-semibold transition-colors disabled:opacity-50"
                                            >
                                                Connect
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Connect Modal */}
            {connectClinicId && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">Connect to Clinic</h2>
                            <button onClick={() => setConnectClinicId(null)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <p className="text-sm text-slate-600">Which pet would you like to register at <strong>{clinics.find(c => c.id === connectClinicId)?.name}</strong>?</p>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Select Pet</label>
                                <div className="space-y-2">
                                    {pets.map(p => (
                                        <label key={p.id} className={clsx(
                                            "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors",
                                            selectedPetForLink === p.id ? 'border-orange-400 bg-orange-50' : 'border-slate-200 hover:border-slate-300'
                                        )}>
                                            <input type="radio" name="pet" value={p.id}
                                                checked={selectedPetForLink === p.id}
                                                onChange={() => setSelectedPetForLink(p.id)} className="hidden" />
                                            <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-lg object-cover" />
                                            <span className="font-semibold text-sm text-slate-800">{p.name}</span>
                                            <span className="text-xs text-slate-400">{p.species}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <button onClick={handleConnect} disabled={connecting || !selectedPetForLink}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all">
                                {connecting ? 'Connecting...' : 'Confirm Connection'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
