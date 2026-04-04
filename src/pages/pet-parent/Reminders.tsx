import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { useToast } from '../../components/Toast';
import { Reminder, ReminderType, Pet } from '../../types';
import { Bell, Plus, X, CheckCircle, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { Link } from 'react-router-dom';

const TYPE_LABELS: Record<ReminderType, string> = {
    vaccine: '💉 Vaccine',
    deworming: '💊 Deworming',
    checkup: '🩺 Checkup',
    medication: '💊 Medication',
    grooming: '✂️ Grooming',
    other: '📋 Other',
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const daysUntil = (iso: string) =>
    Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);

interface ReminderForm { petId: string; type: ReminderType; title: string; dueAt: string; }

export const PetParentReminders = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [pets, setPets] = useState<Pet[]>([]);
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<ReminderForm>({ petId: '', type: 'vaccine', title: '', dueAt: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const [p, r] = await Promise.all([
                api.getPetsByOwner(user.id),
                api.getReminders({ userId: user.id }),
            ]);
            setPets(p);
            setReminders(r);
            if (p.length > 0) setForm(f => ({ ...f, petId: p[0].id }));
            setLoading(false);
        };
        load();
    }, [user]);

    const handleCreate = async () => {
        if (!user || !form.petId || !form.title || !form.dueAt) return;
        setSaving(true);
        try {
            const newRem = await api.createReminder({
                petId: form.petId,
                title: form.title,
                type: form.type,
                dueAt: form.dueAt,
                status: 'pending',
                createdByUserId: user.id,
            });
            setReminders(prev => [...prev, newRem].sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()));
            setShowModal(false);
            setForm(f => ({ ...f, title: '', dueAt: '' }));
            showToast('Reminder created!');
        } finally {
            setSaving(false);
        }
    };

    const markDone = async (id: string) => {
        await api.updateReminderStatus(id, 'done');
        setReminders(prev => prev.map(r => r.id === id ? { ...r, status: 'done' as const } : r));
        showToast('Reminder marked as done ✓');
    };

    // Group by pet
    const grouped = pets.reduce((acc, pet) => {
        acc[pet.id] = reminders.filter(r => r.petId === pet.id);
        return acc;
    }, {} as Record<string, Reminder[]>);

    const pendingCount = reminders.filter(r => r.status === 'pending').length;
    const overdueCount = reminders.filter(r => r.status === 'pending' && daysUntil(r.dueAt) < 0).length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Reminders</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {pendingCount} pending
                        {overdueCount > 0 && <span className="text-rose-500 font-semibold"> · {overdueCount} overdue</span>}
                    </p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    disabled={pets.length === 0}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-orange-200 transition-all"
                >
                    <Plus size={18} /> Add Reminder
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
                </div>
            ) : reminders.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12 text-center">
                    <span className="text-5xl block mb-4">🔔</span>
                    <h3 className="text-lg font-bold text-slate-700">No reminders yet</h3>
                    <p className="text-slate-500 mt-1 mb-6">Add vaccine, deworming, or medication reminders for your pets.</p>
                    <button onClick={() => setShowModal(true)} className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold">
                        Add First Reminder
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    {pets.map(pet => {
                        const petRems = grouped[pet.id] || [];
                        if (petRems.length === 0) return null;
                        return (
                            <div key={pet.id}>
                                <div className="flex items-center gap-3 mb-3">
                                    <img src={pet.avatar} alt={pet.name} className="w-8 h-8 rounded-lg object-cover" />
                                    <h2 className="font-bold text-slate-700">{pet.name}</h2>
                                    <span className="text-xs text-slate-400">{petRems.filter(r => r.status === 'pending').length} pending</span>
                                </div>
                                <div className="space-y-2">
                                    {petRems.map(rem => {
                                        const due = daysUntil(rem.dueAt);
                                        const overdue = rem.status === 'pending' && due < 0;
                                        const done = rem.status === 'done';
                                        return (
                                            <div key={rem.id} className={clsx(
                                                "flex items-center gap-4 bg-white rounded-2xl border px-4 py-3 shadow-sm",
                                                overdue ? 'border-rose-200 bg-rose-50/30' : 'border-slate-100'
                                            )}>
                                                <div className={clsx(
                                                    "w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0",
                                                    done ? 'bg-emerald-50' : overdue ? 'bg-rose-100' : 'bg-orange-50'
                                                )}>
                                                    {done ? '✅' : overdue ? '🚨' : '⏰'}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={clsx("font-semibold text-sm", done && "line-through text-slate-400")}>
                                                        {rem.title}
                                                    </p>
                                                    <p className="text-xs text-slate-500">{TYPE_LABELS[rem.type]} · {formatDate(rem.dueAt)}</p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    {rem.status === 'pending' && (
                                                        <span className={clsx(
                                                            "text-xs px-2 py-1 rounded-full font-semibold",
                                                            overdue ? 'bg-rose-100 text-rose-600' :
                                                                due === 0 ? 'bg-amber-100 text-amber-700' :
                                                                    due <= 7 ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-500'
                                                        )}>
                                                            {overdue ? `${Math.abs(due)}d overdue` : due === 0 ? 'Today' : `In ${due}d`}
                                                        </span>
                                                    )}
                                                    {rem.status === 'pending' && (
                                                        <button
                                                            onClick={() => markDone(rem.id)}
                                                            className="text-xs text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 font-semibold transition-colors flex items-center gap-1"
                                                        >
                                                            <CheckCircle size={12} /> Done
                                                        </button>
                                                    )}
                                                    {done && <span className="text-xs text-emerald-600 font-semibold">Completed</span>}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Reminder Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">New Reminder</h2>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Pet *</label>
                                <select value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-orange-400">
                                    {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ReminderType }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-orange-400">
                                    {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Reminder Name *</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    placeholder="e.g., Annual Rabies Booster"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Due Date *</label>
                                <input type="date" value={form.dueAt} onChange={e => setForm(f => ({ ...f, dueAt: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            <button onClick={handleCreate} disabled={saving || !form.petId || !form.title || !form.dueAt}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-200 transition-all">
                                {saving ? 'Creating...' : 'Create Reminder'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
