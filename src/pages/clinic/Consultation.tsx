import React, { useState, useEffect, useCallback } from 'react';
import { Stethoscope, Plus, X, Trash2, ChevronRight, Calendar, FileText, Check } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { Appointment, Consultation, Prescription } from '../../types';
import { clsx } from 'clsx';

interface RxRow { medicationName: string; dosage: string; frequency: string; duration: string; instructions: string; }

const emptyRx = (): RxRow => ({ medicationName: '', dosage: '', frequency: 'Once daily', duration: '7 days', instructions: '' });

export const ClinicConsultation = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [consultations, setConsultations] = useState<Consultation[]>([]);
    const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [tab, setTab] = useState<'queue' | 'history'>('queue');

    const [form, setForm] = useState({
        chiefComplaint: '', clinicalNotes: '', diagnosis: '',
        treatmentPlan: '', followUpDate: '',
    });
    const [prescriptions, setPrescriptions] = useState<RxRow[]>([emptyRx()]);

    const loadData = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const clinic = await apiClient.get('/clinics/mine');
            const clinicId = clinic.data.clinic?.id;
            if (!clinicId) { setIsLoading(false); return; }

            const [apptRes, consRes] = await Promise.all([
                apiClient.get(`/appointments?clinicId=${clinicId}&status=CONFIRMED`),
                apiClient.get(`/consultations?clinicId=${clinicId}`),
            ]);
            setAppointments(apptRes.data.appointments || []);
            setConsultations(consRes.data.consultations || []);
        } catch {
            showToast('Failed to load data', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleSelectAppt = (appt: Appointment) => {
        setSelectedAppt(appt);
        setForm({ chiefComplaint: appt.reason || '', clinicalNotes: '', diagnosis: '', treatmentPlan: '', followUpDate: '' });
        setPrescriptions([emptyRx()]);
    };

    const addRxRow = () => setPrescriptions(prev => [...prev, emptyRx()]);
    const removeRxRow = (idx: number) => setPrescriptions(prev => prev.filter((_, i) => i !== idx));
    const updateRx = (idx: number, field: keyof RxRow, value: string) => {
        setPrescriptions(prev => prev.map((rx, i) => i === idx ? { ...rx, [field]: value } : rx));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAppt) return;
        setIsSaving(true);
        try {
            const clinic = await apiClient.get('/clinics/mine');
            const validRx = prescriptions.filter(rx => rx.medicationName.trim());
            await apiClient.post('/consultations', {
                appointmentId: selectedAppt.id,
                petId: selectedAppt.petId,
                clinicId: clinic.data.clinic.id,
                ...form,
                prescriptions: validRx.length > 0 ? validRx : undefined,
            });
            showToast('Consultation saved & appointment completed!', 'success');
            setSelectedAppt(null);
            loadData();
        } catch {
            showToast('Failed to save consultation', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-80px)] gap-0 -m-4 md:-m-8 overflow-hidden bg-slate-50">
            {/* Left: Appointment Queue */}
            <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 hidden md:flex">
                <div className="p-4 border-b border-slate-100">
                    <h2 className="font-bold text-slate-800 text-base">Consultation Queue</h2>
                    <div className="flex gap-1 mt-3">
                        {(['queue', 'history'] as const).map(t => (
                            <button key={t} onClick={() => setTab(t)} className={clsx('flex-1 py-1.5 rounded-lg text-sm font-medium transition-all capitalize', tab === t ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-50')}>
                                {t === 'queue' ? 'Today\'s Queue' : 'History'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="w-6 h-6 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                        </div>
                    ) : tab === 'queue' ? (
                        appointments.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 text-sm">
                                <Stethoscope className="mx-auto mb-2 text-slate-300" size={28} />
                                No confirmed appointments
                            </div>
                        ) : appointments.map(appt => (
                            <button key={appt.id} onClick={() => handleSelectAppt(appt)} className={clsx(
                                'w-full text-left p-3 rounded-xl border transition-all hover:shadow-sm',
                                selectedAppt?.id === appt.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-100 bg-white hover:border-slate-200'
                            )}>
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-slate-800 text-sm">{appt.pet?.name || 'Pet'}</p>
                                    <ChevronRight size={14} className="text-slate-400" />
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">{appt.reason}</p>
                                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                                    <Calendar size={10} />
                                    {new Date(appt.datetime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </button>
                        ))
                    ) : (
                        consultations.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 text-sm">No consultation history</div>
                        ) : consultations.map(cons => (
                            <div key={cons.id} className="p-3 rounded-xl border border-slate-100 bg-white">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-slate-800 text-sm">{cons.pet?.name || 'Pet'}</p>
                                    <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">Done</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5 truncate">{cons.diagnosis}</p>
                                <p className="text-xs text-slate-400 mt-1">{new Date(cons.date).toLocaleDateString('en-IN')}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right: Consultation Form */}
            <div className="flex-1 overflow-y-auto">
                {!selectedAppt ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                            <Stethoscope size={28} className="text-emerald-600" />
                        </div>
                        <h3 className="font-bold text-slate-700 text-lg">Start a Consultation</h3>
                        <p className="text-slate-400 text-sm mt-2 max-w-sm">Select a confirmed appointment from the queue on the left to begin recording clinical notes.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-6 max-w-3xl">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Consultation Notes</h2>
                                <p className="text-slate-500 text-sm">{selectedAppt.pet?.name} — {new Date(selectedAppt.datetime).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</p>
                            </div>
                            <button type="button" onClick={() => setSelectedAppt(null)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
                        </div>

                        {/* Clinical Notes */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                            <h3 className="font-semibold text-slate-800 flex items-center gap-2"><FileText size={16} className="text-emerald-600" /> Clinical Notes</h3>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Chief Complaint</label>
                                <input value={form.chiefComplaint} onChange={e => setForm(f => ({ ...f, chiefComplaint: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" placeholder="Primary reason for visit" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Clinical Notes / Observations</label>
                                <textarea value={form.clinicalNotes} onChange={e => setForm(f => ({ ...f, clinicalNotes: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm resize-none" rows={4} placeholder="Examination findings, vitals, observations..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Diagnosis</label>
                                <input value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" placeholder="e.g. Canine parvovirus, Otitis externa..." required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Treatment Plan</label>
                                <textarea value={form.treatmentPlan} onChange={e => setForm(f => ({ ...f, treatmentPlan: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm resize-none" rows={3} placeholder="Treatment approach, special instructions..." />
                            </div>
                            <div className="w-48">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Follow-up Date</label>
                                <input type="date" value={form.followUpDate} onChange={e => setForm(f => ({ ...f, followUpDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" />
                            </div>
                        </div>

                        {/* Prescriptions */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Plus size={16} className="text-emerald-600" /> Prescription</h3>
                                <button type="button" onClick={addRxRow} className="text-sm text-emerald-600 font-medium flex items-center gap-1 hover:text-emerald-700">
                                    <Plus size={14} /> Add Row
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-xs text-slate-400 font-medium text-left">
                                            <th className="pb-2 pr-2">Medication</th>
                                            <th className="pb-2 pr-2">Dosage</th>
                                            <th className="pb-2 pr-2">Frequency</th>
                                            <th className="pb-2 pr-2">Duration</th>
                                            <th className="pb-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="space-y-2">
                                        {prescriptions.map((rx, idx) => (
                                            <tr key={idx}>
                                                <td className="pr-2 pb-2"><input value={rx.medicationName} onChange={e => updateRx(idx, 'medicationName', e.target.value)} className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none focus:border-emerald-400 text-sm" placeholder="Drug name" /></td>
                                                <td className="pr-2 pb-2"><input value={rx.dosage} onChange={e => updateRx(idx, 'dosage', e.target.value)} className="w-24 px-2 py-2 rounded-lg border border-slate-200 outline-none focus:border-emerald-400 text-sm" placeholder="250mg" /></td>
                                                <td className="pr-2 pb-2"><input value={rx.frequency} onChange={e => updateRx(idx, 'frequency', e.target.value)} className="w-28 px-2 py-2 rounded-lg border border-slate-200 outline-none focus:border-emerald-400 text-sm" /></td>
                                                <td className="pr-2 pb-2"><input value={rx.duration} onChange={e => updateRx(idx, 'duration', e.target.value)} className="w-20 px-2 py-2 rounded-lg border border-slate-200 outline-none focus:border-emerald-400 text-sm" /></td>
                                                <td className="pb-2">
                                                    <button type="button" onClick={() => removeRxRow(idx)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 size={14} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex gap-3">
                            <button type="button" onClick={() => setSelectedAppt(null)} className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                            <button type="submit" disabled={isSaving} className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-emerald-900/20">
                                {isSaving ? (
                                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</span>
                                ) : (<><Check size={16} /> Complete & Save Consultation</>)}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};
