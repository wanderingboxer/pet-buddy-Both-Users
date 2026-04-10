import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Plus, X, Download, Calendar, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { Vaccination, Pet } from '../../types';
import { clsx } from 'clsx';

const COMMON_VACCINES = [
    'DHPPi (5-in-1)', 'Rabies', 'Bordetella', 'Leptospirosis',
    'Parvovirus', 'Distemper', 'Hepatitis', 'FVRCP (Cat 3-in-1)',
    'FeLV (Feline Leukemia)', 'FIV', 'Other'
];

export const Vaccinations = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [pets, setPets] = useState<Pet[]>([]);
    const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
    const [selectedPet, setSelectedPet] = useState<string>('all');
    const [isLoading, setIsLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);

    const [form, setForm] = useState({
        petId: '', vaccineName: '', batchNo: '', dateGiven: new Date().toISOString().split('T')[0],
        nextDueDate: '', administeredBy: ''
    });

    const loadData = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const [petsRes, vacsRes] = await Promise.all([
                apiClient.get('/pets'),
                apiClient.get('/vaccinations'),
            ]);
            setPets(petsRes.data.pets || []);
            setVaccinations(vacsRes.data.vaccinations || []);
            if (petsRes.data.pets?.length > 0) {
                setForm(f => ({ ...f, petId: petsRes.data.pets[0].id }));
            }
        } catch {
            showToast('Failed to load vaccinations', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);

    const filtered = selectedPet === 'all' ? vaccinations : vaccinations.filter(v => v.petId === selectedPet);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await apiClient.post('/vaccinations', form);
            setVaccinations(prev => [res.data.vaccination, ...prev]);
            setShowAdd(false);
            setForm(f => ({ ...f, vaccineName: '', batchNo: '', nextDueDate: '', administeredBy: '' }));
            showToast('Vaccination added! Reminder set for next due date.', 'success');
        } catch {
            showToast('Failed to add vaccination', 'error');
        }
    };

    const isOverdue = (nextDue?: string) => nextDue && new Date(nextDue) < new Date();
    const isDueSoon = (nextDue?: string) => {
        if (!nextDue) return false;
        const days = (new Date(nextDue).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return days <= 30 && days >= 0;
    };

    const getPetName = (petId: string) => pets.find(p => p.id === petId)?.name || 'Unknown';

    const totalDue = vaccinations.filter(v => isOverdue(v.nextDueDate) || isDueSoon(v.nextDueDate)).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Vaccinations</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Track vaccination history and upcoming boosters</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-pink-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-orange-100"
                >
                    <Plus size={18} /> Add Record
                </button>
            </div>

            {/* Alert Banner */}
            {totalDue > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                    <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-amber-800 text-sm">{totalDue} vaccination{totalDue > 1 ? 's' : ''} due soon or overdue</p>
                        <p className="text-amber-600 text-xs mt-0.5">Schedule a vet visit to keep your pets protected.</p>
                    </div>
                </div>
            )}

            {/* Pet Filter */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setSelectedPet('all')}
                    className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-all', selectedPet === 'all' ? 'bg-orange-100 text-orange-700' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}
                >All Pets</button>
                {pets.map(p => (
                    <button
                        key={p.id}
                        onClick={() => setSelectedPet(p.id)}
                        className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-all', selectedPet === p.id ? 'bg-orange-100 text-orange-700' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}
                    >{p.name}</button>
                ))}
            </div>

            {/* Vaccination Cards */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <ShieldCheck className="mx-auto mb-3 text-slate-300" size={40} />
                    <p className="text-slate-500 font-medium">No vaccination records yet</p>
                    <button onClick={() => setShowAdd(true)} className="mt-3 text-orange-500 text-sm font-semibold hover:underline">+ Add first record</button>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map(vac => {
                        const overdue = isOverdue(vac.nextDueDate);
                        const dueSoon = isDueSoon(vac.nextDueDate);
                        return (
                            <div key={vac.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', overdue ? 'bg-red-100' : dueSoon ? 'bg-amber-100' : 'bg-emerald-100')}>
                                            <ShieldCheck size={20} className={overdue ? 'text-red-500' : dueSoon ? 'text-amber-500' : 'text-emerald-600'} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-800">{vac.vaccineName}</h3>
                                            <p className="text-xs text-slate-500">{getPetName(vac.petId)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {overdue && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Overdue</span>}
                                        {dueSoon && !overdue && <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full font-medium">Due soon</span>}
                                        {!overdue && !dueSoon && vac.nextDueDate && <CheckCircle2 size={16} className="text-emerald-500" />}
                                        {vac.certificateUrl && (
                                            <a href={vac.certificateUrl} target="_blank" rel="noopener noreferrer" className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 hover:bg-orange-100 hover:text-orange-600 transition-colors" title="Download certificate">
                                                <Download size={14} />
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p className="text-slate-400 text-xs mb-0.5">Date Given</p>
                                        <p className="font-medium text-slate-700 flex items-center gap-1">
                                            <Calendar size={12} className="text-slate-400" />
                                            {new Date(vac.dateGiven).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </p>
                                    </div>
                                    {vac.nextDueDate && (
                                        <div>
                                            <p className="text-slate-400 text-xs mb-0.5">Next Due</p>
                                            <p className={clsx('font-medium flex items-center gap-1', overdue ? 'text-red-600' : dueSoon ? 'text-amber-600' : 'text-slate-700')}>
                                                <Calendar size={12} />
                                                {new Date(vac.nextDueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                    )}
                                    {vac.administeredBy && (
                                        <div className="col-span-2">
                                            <p className="text-slate-400 text-xs mb-0.5">Given by</p>
                                            <p className="font-medium text-slate-700">{vac.administeredBy}</p>
                                        </div>
                                    )}
                                    {vac.batchNo && (
                                        <div>
                                            <p className="text-slate-400 text-xs mb-0.5">Batch No.</p>
                                            <p className="font-medium text-slate-700 font-mono text-xs">{vac.batchNo}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Modal */}
            {showAdd && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800">Add Vaccination Record</h2>
                            <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleAdd} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pet</label>
                                <select value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm bg-white" required>
                                    {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Vaccine Name</label>
                                <select value={form.vaccineName} onChange={e => setForm(f => ({ ...f, vaccineName: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm bg-white" required>
                                    <option value="">Select vaccine</option>
                                    {COMMON_VACCINES.map(v => <option key={v} value={v}>{v}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Date Given</label>
                                    <input type="date" value={form.dateGiven} onChange={e => setForm(f => ({ ...f, dateGiven: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Next Due (optional)</label>
                                    <input type="date" value={form.nextDueDate} onChange={e => setForm(f => ({ ...f, nextDueDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Batch No. (optional)</label>
                                    <input value={form.batchNo} onChange={e => setForm(f => ({ ...f, batchNo: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" placeholder="e.g. B2024-101" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Administered By</label>
                                    <input value={form.administeredBy} onChange={e => setForm(f => ({ ...f, administeredBy: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-orange-400 text-sm" placeholder="Dr. Name / Clinic" />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-orange-400 to-pink-500 text-white font-semibold text-sm">Save Record</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
