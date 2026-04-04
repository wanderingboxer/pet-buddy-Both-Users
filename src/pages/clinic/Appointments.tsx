import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Appointment, AppointmentStatus, Pet } from '../../types';
import { Calendar, Plus, X, CheckCircle, XCircle, Clock, Filter } from 'lucide-react';
import { clsx } from 'clsx';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

const STATUS_STYLES: Record<AppointmentStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-100',
    confirmed: 'bg-blue-50 text-blue-700 border-blue-100',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
};

interface ApptForm { petId: string; datetime: string; reason: string; notes: string; }

export const ClinicAppointments = () => {
    const { user } = useAuthStore();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [patients, setPatients] = useState<Pet[]>([]);
    const [clinicId, setClinicId] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
    const [form, setForm] = useState<ApptForm>({ petId: '', datetime: '', reason: '', notes: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const clinic = await api.getClinicByOwnerId(user.id);
            if (clinic) {
                setClinicId(clinic.id);
                const [appts, pets] = await Promise.all([
                    api.getAppointments({ clinicId: clinic.id }),
                    api.getPetsByClinic(clinic.id),
                ]);
                setAppointments(appts);
                setPatients(pets);
                if (pets.length > 0) setForm(f => ({ ...f, petId: pets[0].id }));
            }
            setLoading(false);
        };
        load();
    }, [user]);

    const handleCreate = async () => {
        if (!form.petId || !form.datetime || !form.reason) return;
        setSaving(true);
        try {
            const newAppt = await api.createAppointment({
                petId: form.petId,
                clinicId,
                datetime: form.datetime,
                reason: form.reason,
                notes: form.notes,
            });
            setAppointments(prev => [newAppt, ...prev].sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime()));
            setShowModal(false);
            setForm(f => ({ ...f, datetime: '', reason: '', notes: '' }));
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (id: string, status: AppointmentStatus) => {
        await api.updateAppointmentStatus(id, status);
        setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    };

    const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

    const grouped = filtered.reduce((acc, appt) => {
        const key = isToday(appt.datetime) ? 'Today' : formatDate(appt.datetime);
        if (!acc[key]) acc[key] = [];
        acc[key].push(appt);
        return acc;
    }, {} as Record<string, Appointment[]>);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
                    <p className="text-slate-500 text-sm mt-1">{appointments.length} total</p>
                </div>
                <button onClick={() => setShowModal(true)} disabled={patients.length === 0}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-emerald-200 transition-all">
                    <Plus size={18} /> New Appointment
                </button>
            </div>

            {/* Status Filters */}
            <div className="flex gap-2 flex-wrap">
                {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map(s => (
                    <button key={s} onClick={() => setFilter(s)}
                        className={clsx("px-4 py-2 rounded-xl text-sm font-medium border capitalize transition-colors",
                            filter === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400')}>
                        {s}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" /></div>
            ) : Object.keys(grouped).length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <Calendar className="mx-auto text-slate-300 mb-3" size={36} />
                    <p className="font-semibold text-slate-600">No appointments found</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([dateKey, appts]) => (
                        <div key={dateKey}>
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                {dateKey === 'Today' && <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />}
                                {dateKey}
                            </h3>
                            <div className="space-y-3">
                                {appts.map(appt => {
                                    const pet = patients.find(p => p.id === appt.petId);
                                    return (
                                        <div key={appt.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4">
                                            {pet && <img src={pet.avatar} alt={pet.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                                    <p className="font-bold text-slate-800">{pet?.name || 'Unknown'}</p>
                                                    <span className={clsx("text-xs px-2 py-0.5 rounded-full border font-medium capitalize", STATUS_STYLES[appt.status])}>
                                                        {appt.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600">{appt.reason}</p>
                                                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><Clock size={11} />{formatTime(appt.datetime)}</p>
                                                {appt.notes && <p className="text-xs text-slate-500 mt-1 italic">{appt.notes}</p>}
                                            </div>
                                            {/* Quick Actions */}
                                            {appt.status === 'pending' && (
                                                <div className="flex gap-2 shrink-0">
                                                    <button onClick={() => updateStatus(appt.id, 'confirmed')} className="w-9 h-9 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center transition-colors" title="Confirm">
                                                        <CheckCircle size={16} />
                                                    </button>
                                                    <button onClick={() => updateStatus(appt.id, 'cancelled')} className="w-9 h-9 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl flex items-center justify-center transition-colors" title="Cancel">
                                                        <XCircle size={16} />
                                                    </button>
                                                </div>
                                            )}
                                            {appt.status === 'confirmed' && (
                                                <button onClick={() => updateStatus(appt.id, 'completed')} className="shrink-0 text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
                                                    Complete
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* New Appointment Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">New Appointment</h2>
                            <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><X size={16} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Patient *</label>
                                <select value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-emerald-400">
                                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date & Time *</label>
                                <input type="datetime-local" value={form.datetime} onChange={e => setForm(f => ({ ...f, datetime: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Reason *</label>
                                <input value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                                    placeholder="e.g., Annual Checkup, Vaccination" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                                    placeholder="Optional notes..." className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none resize-none" />
                            </div>
                            <button onClick={handleCreate} disabled={saving || !form.petId || !form.datetime || !form.reason}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-200 transition-all">
                                {saving ? 'Scheduling...' : 'Schedule Appointment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
