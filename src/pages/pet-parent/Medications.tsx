import React, { useState, useEffect, useCallback } from 'react';
import { Pill, Plus, X, Check, ChevronDown, ChevronUp, AlertCircle, Clock } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { Medication, Pet } from '../../types';
import { clsx } from 'clsx';

const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Every 8 hours', 'Every 12 hours', 'Once weekly', 'As needed'];

export const Medications = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [pets, setPets] = useState<Pet[]>([]);
    const [medications, setMedications] = useState<Medication[]>([]);
    const [selectedPet, setSelectedPet] = useState<string>('all');
    const [showActive, setShowActive] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const [form, setForm] = useState({
        petId: '', name: '', dosage: '', frequency: 'Once daily',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '', instructions: ''
    });

    const loadData = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const [petsRes, medsRes] = await Promise.all([
                apiClient.get('/pets'),
                apiClient.get('/medications'),
            ]);
            setPets(petsRes.data.pets || []);
            setMedications(medsRes.data.medications || []);
            if (petsRes.data.pets?.length > 0) {
                setForm(f => ({ ...f, petId: petsRes.data.pets[0].id }));
            }
        } catch {
            showToast('Failed to load medications', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);

    const filtered = medications.filter(m => {
        if (selectedPet !== 'all' && m.petId !== selectedPet) return false;
        if (showActive && !m.isActive) return false;
        if (!showActive && m.isActive) return false;
        return true;
    });

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await apiClient.post('/medications', form);
            setMedications(prev => [res.data.medication, ...prev]);
            setShowAdd(false);
            setForm(f => ({ ...f, name: '', dosage: '', endDate: '', instructions: '' }));
            showToast('Medication added', 'success');
        } catch {
            showToast('Failed to add medication', 'error');
        }
    };

    const handleMarkDone = async (id: string) => {
        try {
            await apiClient.patch(`/medications/${id}`, { isActive: false });
            setMedications(prev => prev.map(m => m.id === id ? { ...m, isActive: false } : m));
            showToast('Marked as completed', 'success');
        } catch {
            showToast('Failed to update', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await apiClient.delete(`/medications/${id}`);
            setMedications(prev => prev.filter(m => m.id !== id));
            showToast('Medication removed', 'success');
        } catch {
            showToast('Failed to delete', 'error');
        }
    };

    const getPetName = (petId: string) => pets.find(p => p.id === petId)?.name || 'Unknown';

    const isExpiringSoon = (endDate?: string) => {
        if (!endDate) return false;
        const daysLeft = (new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return daysLeft <= 3 && daysLeft >= 0;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Medications</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Track your pets' medications and dosage schedules</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-pink-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-orange-100 hover:shadow-orange-200 transition-all"
                >
                    <Plus size={18} /> Add Medication
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={selectedPet}
                    onChange={(e) => setSelectedPet(e.target.value)}
                    className="pl-3 pr-8 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-orange-400 bg-white"
                >
                    <option value="all">All Pets</option>
                    {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
                    <button
                        onClick={() => setShowActive(true)}
                        className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all', showActive ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500')}
                    >Active</button>
                    <button
                        onClick={() => setShowActive(false)}
                        className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all', !showActive ? 'bg-white shadow-sm text-slate-700' : 'text-slate-500')}
                    >Completed</button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active', value: medications.filter(m => m.isActive).length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Completed', value: medications.filter(m => !m.isActive).length, color: 'text-slate-600', bg: 'bg-slate-50' },
                    { label: 'Expiring Soon', value: medications.filter(m => m.isActive && isExpiringSoon(m.endDate)).length, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Total Pets', value: new Set(medications.map(m => m.petId)).size, color: 'text-orange-600', bg: 'bg-orange-50' },
                ].map(stat => (
                    <div key={stat.label} className={clsx('rounded-2xl p-4 flex flex-col gap-1', stat.bg)}>
                        <span className={clsx('text-2xl font-bold', stat.color)}>{stat.value}</span>
                        <span className="text-sm text-slate-500 font-medium">{stat.label}</span>
                    </div>
                ))}
            </div>

            {/* Medication List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <Pill className="mx-auto mb-3 text-slate-300" size={40} />
                    <p className="text-slate-500 font-medium">No {showActive ? 'active' : 'completed'} medications</p>
                    {showActive && (
                        <button onClick={() => setShowAdd(true)} className="mt-3 text-orange-500 text-sm font-semibold hover:underline">
                            + Add first medication
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(med => (
                        <div key={med.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="p-4 flex items-start gap-4">
                                <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', med.isActive ? 'bg-orange-100' : 'bg-slate-100')}>
                                    <Pill size={20} className={med.isActive ? 'text-orange-500' : 'text-slate-400'} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="font-semibold text-slate-800">{med.name}</h3>
                                        {isExpiringSoon(med.endDate) && (
                                            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                                <AlertCircle size={10} /> Ending soon
                                            </span>
                                        )}
                                        {!med.isActive && (
                                            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Completed</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 mt-0.5">{getPetName(med.petId)} • {med.dosage}</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        <Clock size={12} className="text-slate-400" />
                                        <span className="text-xs text-slate-500">{med.frequency}</span>
                                        {med.endDate && (
                                            <span className="text-xs text-slate-400 ml-2">
                                                Until {new Date(med.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {med.isActive && (
                                        <button
                                            onClick={() => handleMarkDone(med.id)}
                                            title="Mark as completed"
                                            className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition-colors"
                                        >
                                            <Check size={16} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(med.id)}
                                        className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                    <button
                                        onClick={() => setExpandedId(expandedId === med.id ? null : med.id)}
                                        className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors"
                                    >
                                        {expandedId === med.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                </div>
                            </div>
                            {expandedId === med.id && (
                                <div className="px-4 pb-4 pt-0 border-t border-slate-50 bg-slate-50/50">
                                    <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                                        <div><span className="text-slate-400">Started</span><p className="font-medium text-slate-700">{new Date(med.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
                                        {med.endDate && <div><span className="text-slate-400">Ends</span><p className="font-medium text-slate-700">{new Date(med.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>}
                                        {med.instructions && <div className="col-span-2"><span className="text-slate-400">Instructions</span><p className="font-medium text-slate-700">{med.instructions}</p></div>}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            {showAdd && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800">Add Medication</h2>
                            <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleAdd} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pet</label>
                                <select value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm bg-white" required>
                                    {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Medication Name</label>
                                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" placeholder="e.g. Amoxicillin" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Dosage</label>
                                    <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" placeholder="e.g. 250mg" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Frequency</label>
                                    <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm bg-white">
                                        {FREQUENCIES.map(fr => <option key={fr} value={fr}>{fr}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
                                    <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date (optional)</label>
                                    <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Instructions (optional)</label>
                                <textarea value={form.instructions} onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm resize-none" rows={2} placeholder="e.g. Give with food" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-orange-400 to-pink-500 text-white font-semibold text-sm">Add Medication</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
