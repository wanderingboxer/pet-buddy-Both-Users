import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Reminder, ReminderType, Pet } from '../../types';
import { Bell, Plus, X, CheckCircle, AlertCircle, Users, Zap } from 'lucide-react';
import { clsx } from 'clsx';

const TYPE_LABELS: Record<ReminderType, string> = {
    vaccine: '💉 Vaccine', deworming: '💊 Deworming', checkup: '🩺 Checkup',
    medication: '💊 Medication', grooming: '✂️ Grooming', other: '📋 Other',
};
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);

interface ReminderForm { petId: string; type: ReminderType; title: string; dueAt: string; notes: string; }

export const ClinicReminders = () => {
    const { user } = useAuthStore();
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [patients, setPatients] = useState<Pet[]>([]);
    const [clinicId, setClinicId] = useState('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [form, setForm] = useState<ReminderForm>({ petId: '', type: 'vaccine', title: '', dueAt: '', notes: '' });
    const [saving, setSaving] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'done' | 'overdue'>('all');

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const clinic = await api.getClinicByOwnerId(user.id);
            if (clinic) {
                setClinicId(clinic.id);
                const [rems, pets] = await Promise.all([
                    api.getReminders({ clinicId: clinic.id }),
                    api.getPetsByClinic(clinic.id),
                ]);
                setReminders(rems);
                setPatients(pets);
                if (pets.length > 0) setForm(f => ({ ...f, petId: pets[0].id }));
            }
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
                clinicId,
                title: form.title,
                type: form.type,
                dueAt: form.dueAt,
                status: 'pending',
                createdByUserId: user.id,
                notes: form.notes || undefined,
            });
            setReminders(prev => [...prev, newRem].sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()));
            setShowModal(false);
        } finally {
            setSaving(false);
        }
    };

    const markDone = (id: string) => {
        setReminders(prev => prev.map(r => r.id === id ? { ...r, status: 'done' as const } : r));
    };

    // Bulk recall: puppies under 1 year
    const bulkRecallPuppies = async () => {
        if (!user) return;
        const puppies = patients.filter(p => p.age < 1 && (p.species === 'Dog' || p.species === 'Cat'));
        for (const puppy of puppies) {
            const newRem = await api.createReminder({
                petId: puppy.id, clinicId, title: 'Puppy/Kitten Vaccine Schedule',
                type: 'vaccine', dueAt: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
                status: 'pending', createdByUserId: user.id,
            });
            setReminders(prev => [...prev, newRem]);
        }
        setShowBulkModal(false);
        alert(`Created ${puppies.length} vaccine reminders for young pets!`);
    };

    const filteredReminders = reminders.filter(r => {
        if (filter === 'pending') return r.status === 'pending';
        if (filter === 'done') return r.status === 'done';
        if (filter === 'overdue') return r.status === 'pending' && daysUntil(r.dueAt) < 0;
        return true;
    });

    const overdueCount = reminders.filter(r => r.status === 'pending' && daysUntil(r.dueAt) < 0).length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Recall & Reminders</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {reminders.filter(r => r.status === 'pending').length} pending
                        {overdueCount > 0 && <span className="text-rose-500 font-semibold"> · {overdueCount} overdue</span>}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowBulkModal(true)}
                        className="flex items-center gap-2 border border-emerald-500 text-emerald-600 hover:bg-emerald-50 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                        <Zap size={16} /> Bulk Recall
                    </button>
                    <button onClick={() => setShowModal(true)} disabled={patients.length === 0}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-emerald-200 transition-all">
                        <Plus size={18} /> New Reminder
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {(['all', 'pending', 'overdue', 'done'] as const).map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                        className={clsx("px-4 py-2 rounded-xl text-sm font-medium border capitalize transition-colors",
                            filter === f ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400')}>
                        {f} {f === 'overdue' && overdueCount > 0 && <span className="ml-1 bg-rose-500 text-white rounded-full px-1.5 text-xs">{overdueCount}</span>}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" /></div>
            ) : filteredReminders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <Bell className="mx-auto text-slate-300 mb-3" size={36} />
                    <p className="font-semibold text-slate-600">No reminders found</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredReminders.map(rem => {
                        const pet = patients.find(p => p.id === rem.petId);
                        const due = daysUntil(rem.dueAt);
                        const overdue = rem.status === 'pending' && due < 0;
                        return (
                            <div key={rem.id} className={clsx("bg-white rounded-2xl border shadow-sm p-4 flex items-center gap-4", overdue ? 'border-rose-200' : 'border-slate-100')}>
                                <div className={clsx("w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-lg", overdue ? 'bg-rose-50' : rem.status === 'done' ? 'bg-emerald-50' : 'bg-amber-50')}>
                                    {rem.status === 'done' ? '✅' : overdue ? '🚨' : '⏰'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800">{rem.title}</p>
                                    <p className="text-sm text-slate-500">{pet?.name} · {TYPE_LABELS[rem.type]}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(rem.dueAt)}</p>
                                    {rem.notes && <p className="text-xs text-slate-500 mt-1 italic">{rem.notes}</p>}
                                </div>
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                    {rem.status === 'pending' && (
                                        <span className={clsx("text-xs px-2 py-1 rounded-full font-medium", overdue ? 'bg-rose-50 text-rose-600' : due === 0 ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600')}>
                                            {overdue ? `${Math.abs(due)}d overdue` : due === 0 ? 'Today' : `In ${due}d`}
                                        </span>
                                    )}
                                    {rem.status === 'pending' && (
                                        <button onClick={() => markDone(rem.id)} className="text-xs text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg font-semibold border border-emerald-200 transition-colors flex items-center gap-1">
                                            <CheckCircle size={12} /> Done
                                        </button>
                                    )}
                                    {rem.status === 'done' && <span className="text-xs text-emerald-600 font-semibold">Completed</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* New Reminder Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">New Reminder</h2>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><X size={16} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Patient *</label>
                                <select value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-emerald-400">
                                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ReminderType }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-emerald-400">
                                    {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    placeholder="e.g., Annual Rabies Booster" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Due Date *</label>
                                <input type="date" value={form.dueAt} onChange={e => setForm(f => ({ ...f, dueAt: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none resize-none" />
                            </div>
                            <button onClick={handleCreate} disabled={saving || !form.petId || !form.title || !form.dueAt}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-200 transition-all">
                                {saving ? 'Creating...' : 'Create Reminder'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Recall Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6">
                        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2"><Zap size={20} className="text-amber-500" /> Bulk Recall Engine</h2>
                        <p className="text-slate-500 text-sm mb-6">Auto-create reminders for groups of patients.</p>
                        <div className="space-y-3">
                            <button onClick={bulkRecallPuppies}
                                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 transition-colors">
                                <p className="font-semibold text-slate-800 flex items-center gap-2">🐶 Young Pets Vaccine Schedule</p>
                                <p className="text-sm text-slate-500 mt-1">Create vaccine reminders for all pets under 1 year ({patients.filter(p => p.age < 1).length} pets)</p>
                            </button>
                            <button className="w-full text-left p-4 rounded-xl border border-slate-200 opacity-50 cursor-not-allowed">
                                <p className="font-semibold text-slate-800">📅 Annual Checkup Recall</p>
                                <p className="text-sm text-slate-500 mt-1">Coming soon: Remind all patients due for yearly checkup</p>
                            </button>
                        </div>
                        <button onClick={() => setShowBulkModal(false)} className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};
