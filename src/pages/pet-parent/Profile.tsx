import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { authService } from '../../services/authService';
import { useToast } from '../../components/Toast';
import { Clinic, PetClinicLink, Pet } from '../../types';
import { User, MapPin, Bell, Link2, Trash2, ChevronLeft, Edit3, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';

export const Profile = () => {
    const { user, checkSession } = useAuthStore();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [pets, setPets] = useState<Pet[]>([]);
    const [links, setLinks] = useState<PetClinicLink[]>([]);
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState('');
    const [city, setCity] = useState('');
    const [notifOn, setNotifOn] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        setName(user.name);
        setCity(user.city || '');
        Promise.all([
            api.getPetsByOwner(user.id),
            api.getPetClinicLinks(user.id),
            api.getAllClinics(),
        ]).then(([p, l, c]) => {
            setPets(p);
            setLinks(l);
            setClinics(c);
            setLoading(false);
        });
    }, [user]);

    const connectedClinics = clinics.filter(c => links.some(l => l.clinicId === c.id));

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const updated = await api.updateUser(user.id, { name, city });
            authService.updateCurrentUser(updated);
            checkSession();
            setEditing(false);
            showToast('Profile updated!');
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveClinic = async (clinicId: string) => {
        const petLinks = links.filter(l => l.clinicId === clinicId);
        for (const link of petLinks) {
            await api.removePetClinicLink(link.petId, clinicId);
        }
        setLinks(prev => prev.filter(l => l.clinicId !== clinicId));
        showToast('Clinic removed');
    };

    if (!user) return null;

    return (
        <div className="space-y-6 max-w-2xl">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
                    <ChevronLeft size={18} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
                    <p className="text-slate-500 text-sm">Manage your account</p>
                </div>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-orange-400 via-pink-400 to-purple-500" />
                <div className="px-6 pb-6">
                    <div className="-mt-10 mb-4 flex items-end justify-between">
                        <img src={user.avatar} alt={user.name}
                            className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg object-cover" />
                        <button
                            onClick={() => editing ? setEditing(false) : setEditing(true)}
                            className="flex items-center gap-1.5 text-sm bg-slate-100 hover:bg-orange-50 text-slate-600 hover:text-orange-600 px-3 py-2 rounded-xl font-semibold transition-colors border border-slate-200"
                        >
                            {editing ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
                        </button>
                    </div>

                    {editing ? (
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Display Name</label>
                                <input value={name} onChange={e => setName(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none text-slate-800 font-semibold" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">City</label>
                                <input value={city} onChange={e => setCity(e.target.value)}
                                    placeholder="e.g., Delhi"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none text-slate-800" />
                            </div>
                            <button onClick={handleSave} disabled={saving}
                                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-60">
                                <Check size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-xl font-bold text-slate-800">{user.name}</h2>
                            <p className="text-slate-500 text-sm">{user.email}</p>
                            {user.city && (
                                <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                                    <MapPin size={13} /> {user.city}
                                </p>
                            )}
                            <span className="inline-block mt-2 bg-orange-50 text-orange-700 text-xs font-bold px-2.5 py-1 rounded-full border border-orange-100 capitalize">
                                {user.role.replace('_', ' ')}
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* My Clinics */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Link2 size={18} className="text-slate-500" />
                    <h3 className="font-bold text-slate-800">My Clinics</h3>
                    <span className="ml-auto text-xs text-slate-400">{connectedClinics.length} connected</span>
                </div>
                {loading ? (
                    <div className="h-10 bg-slate-100 animate-pulse rounded-xl" />
                ) : connectedClinics.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-4">No clinics connected. <a href="/app/vets" className="text-orange-600 font-semibold">Find a Vet →</a></p>
                ) : (
                    <div className="space-y-2">
                        {connectedClinics.map(clinic => (
                            <div key={clinic.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                                <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
                                    <span className="text-sm">🏥</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm text-slate-800 truncate">{clinic.name}</p>
                                    <p className="text-xs text-slate-500">{clinic.area}, {clinic.city}</p>
                                </div>
                                <button onClick={() => handleRemoveClinic(clinic.id)}
                                    className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition-colors">
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Notifications */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Bell size={18} className="text-slate-500" />
                    <h3 className="font-bold text-slate-800">Notifications</h3>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50">
                    <div>
                        <p className="font-semibold text-sm text-slate-800">App Reminders</p>
                        <p className="text-xs text-slate-500">Get notified about upcoming pet care</p>
                    </div>
                    <button
                        onClick={() => { setNotifOn(!notifOn); showToast(`Notifications ${!notifOn ? 'enabled' : 'disabled'}`); }}
                        className={clsx("w-12 h-6 rounded-full transition-colors relative",
                            notifOn ? 'bg-orange-500' : 'bg-slate-300')}
                    >
                        <span className={clsx("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all",
                            notifOn ? 'left-[26px]' : 'left-0.5')} />
                    </button>
                </div>
            </div>
        </div>
    );
};
