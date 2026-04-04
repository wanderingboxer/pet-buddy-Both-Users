import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { aiService } from '../../services/ai';
import { useToast } from '../../components/Toast';
import { Pet, HealthRecord, Clinic } from '../../types';
import { Sparkles, AlertTriangle, CheckCircle, FileText, Zap, X } from 'lucide-react';
import { clsx } from 'clsx';

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const SEVERITY_STYLE: Record<string, string> = {
    normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    watch: 'bg-amber-50 text-amber-700 border-amber-200',
    urgent: 'bg-rose-50 text-rose-700 border-rose-200',
};

type Panel = 'report' | 'snapshot';

export const ClinicReports = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [clinic, setClinic] = useState<Clinic | null>(null);
    const [patients, setPatients] = useState<Pet[]>([]);
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [records, setRecords] = useState<HealthRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [recordsLoading, setRecordsLoading] = useState(false);
    const [generating, setGenerating] = useState<Panel | null>(null);
    const [aiReport, setAiReport] = useState<{ summary: string; riskFlags: string[]; timeline: string[] } | null>(null);
    const [snapshot, setSnapshot] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const c = await api.getClinicByOwnerId(user.id);
            if (!c) { setLoading(false); return; }
            setClinic(c);
            const p = await api.getPetsByClinic(c.id);
            setPatients(p);
            if (p.length > 0) selectPet(p[0], c.id);
            setLoading(false);
        };
        load();
    }, [user]);

    const selectPet = async (pet: Pet, clinicId?: string) => {
        setSelectedPet(pet);
        setAiReport(null);
        setSnapshot(null);
        setRecordsLoading(true);
        const recs = await api.getHealthRecords(pet.id);
        setRecords(recs);
        setRecordsLoading(false);
    };

    const generateFullReport = async () => {
        if (!selectedPet) return;
        setGenerating('report');
        try {
            await new Promise(r => setTimeout(r, 2000)); // simulate AI
            setAiReport({
                summary: `${selectedPet.name} is a ${selectedPet.age}-year-old ${selectedPet.breed} with ${records.length} health record(s) on file. Overall health trajectory is stable. Vaccination history appears complete based on records. Monitoring recommended for ${selectedPet.knownAllergies.length > 0 ? selectedPet.knownAllergies.join(', ') + ' allergies' : 'routine care parameters'}.`,
                riskFlags: records.flatMap(r => r.aiRiskFlags || []).filter(Boolean),
                timeline: [
                    `Last visit recorded: ${records[0] ? formatDate(records[0].date) : 'N/A'}`,
                    `${records.filter(r => r.type === 'vaccination').length} vaccination(s) on file`,
                    `${records.filter(r => r.type === 'lab_report').length} lab report(s) uploaded`,
                ],
            });
            showToast('AI report generated!');
        } finally {
            setGenerating(null);
        }
    };

    const generateSnapshot = async () => {
        if (!selectedPet) return;
        setGenerating('snapshot');
        try {
            const text = await aiService.summarizeMedicalHistory(selectedPet, records);
            setSnapshot(text);
            showToast('Emergency snapshot ready!');
        } finally {
            setGenerating(null);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" />
        </div>
    );

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-800">Patient Reports</h1>
            <div className="flex gap-4 h-[calc(100vh-180px)]">
                {/* Left: Patient list */}
                <div className="w-56 shrink-0 bg-white rounded-2xl border border-slate-200 overflow-y-auto">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 pt-4 pb-2">Patients</p>
                    {patients.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-8 px-4">No patients linked to this clinic.</p>
                    ) : patients.map(pet => (
                        <button
                            key={pet.id}
                            onClick={() => selectPet(pet)}
                            className={clsx(
                                "w-full flex items-center gap-2.5 px-4 py-3 transition-colors text-left",
                                selectedPet?.id === pet.id
                                    ? 'bg-emerald-50 border-l-2 border-emerald-500'
                                    : 'hover:bg-slate-50 border-l-2 border-transparent'
                            )}
                        >
                            <img src={pet.avatar} alt={pet.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">{pet.name}</p>
                                <p className="text-xs text-slate-400 truncate">{pet.breed}</p>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Right: Report panel */}
                <div className="flex-1 overflow-y-auto space-y-4">
                    {!selectedPet ? (
                        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
                            <FileText size={40} className="mx-auto text-slate-300 mb-3" />
                            <p className="text-slate-500">Select a patient to view their report</p>
                        </div>
                    ) : (
                        <>
                            {/* Patient header */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
                                <img src={selectedPet.avatar} alt={selectedPet.name} className="w-14 h-14 rounded-xl object-cover" />
                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-slate-800">{selectedPet.name}</h2>
                                    <p className="text-sm text-slate-500">{selectedPet.species} · {selectedPet.breed} · {selectedPet.age} yr · {selectedPet.sex}</p>
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {selectedPet.knownAllergies.map(a => (
                                            <span key={a} className="text-xs bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full font-medium">⚠️ {a}</span>
                                        ))}
                                        {selectedPet.chronicConditions?.map(c => (
                                            <span key={c} className="text-xs bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full font-medium">🔁 {c}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={generateFullReport} disabled={!!generating}
                                        className="flex items-center gap-1.5 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2.5 rounded-xl font-semibold disabled:opacity-60 shadow-sm">
                                        <Sparkles size={15} />
                                        {generating === 'report' ? 'Generating...' : 'AI Report'}
                                    </button>
                                    <button onClick={generateSnapshot} disabled={!!generating}
                                        className="flex items-center gap-1.5 text-sm bg-rose-600 text-white px-4 py-2.5 rounded-xl font-semibold disabled:opacity-60 shadow-sm">
                                        <Zap size={15} />
                                        {generating === 'snapshot' ? 'Generating...' : 'Snapshot'}
                                    </button>
                                </div>
                            </div>

                            {/* Emergency Snapshot (dark card) */}
                            {snapshot && (
                                <div className="bg-slate-900 rounded-2xl p-5 border border-slate-700 relative">
                                    <button onClick={() => setSnapshot(null)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-300">
                                        <X size={16} />
                                    </button>
                                    <div className="flex items-center gap-2 mb-3">
                                        <Zap size={16} className="text-rose-400" />
                                        <p className="text-xs font-bold text-rose-400 uppercase tracking-wider">Emergency Snapshot</p>
                                    </div>
                                    <p className="text-white font-bold text-lg">{selectedPet.name}</p>
                                    <p className="text-slate-300 text-sm">{selectedPet.species} · {selectedPet.breed} · {selectedPet.sex} · {selectedPet.age} yr · {selectedPet.weight}kg</p>
                                    {selectedPet.knownAllergies.length > 0 && (
                                        <div className="mt-3 p-3 bg-rose-900/40 rounded-xl border border-rose-800">
                                            <p className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">⚠️ ALLERGIES</p>
                                            <p className="text-white font-bold">{selectedPet.knownAllergies.join(', ')}</p>
                                        </div>
                                    )}
                                    <div className="mt-3 p-3 bg-slate-800 rounded-xl">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">AI Assessment</p>
                                        <p className="text-slate-200 text-sm leading-relaxed">{snapshot}</p>
                                    </div>
                                </div>
                            )}

                            {/* AI Full Report */}
                            {aiReport && (
                                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Sparkles size={16} className="text-purple-600" />
                                        <h3 className="font-bold text-slate-800">AI Health Report</h3>
                                    </div>
                                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                                        <p className="text-sm text-slate-700 leading-relaxed">{aiReport.summary}</p>
                                    </div>
                                    {aiReport.riskFlags.length > 0 && (
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Risk Flags</p>
                                            <div className="space-y-1.5">
                                                {aiReport.riskFlags.map((flag, i) => (
                                                    <div key={i} className="flex items-start gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                                                        <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                                                        {flag}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {aiReport.timeline.length > 0 && (
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Timeline Notes</p>
                                            <ul className="space-y-1.5">
                                                {aiReport.timeline.map((note, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                                        <CheckCircle size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                                                        {note}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Health records */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-5">
                                <h3 className="font-bold text-slate-800 mb-3">Health Records ({records.length})</h3>
                                {recordsLoading ? (
                                    <div className="h-24 bg-slate-100 animate-pulse rounded-xl" />
                                ) : records.length === 0 ? (
                                    <p className="text-sm text-slate-500 text-center py-6">No records on file for this patient.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {records.map(rec => (
                                            <div key={rec.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                <FileText size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-sm text-slate-800">{rec.title}</p>
                                                    <p className="text-xs text-slate-500 mt-0.5">{rec.type.replace('_', ' ')} · {formatDate(rec.date)}</p>
                                                    {rec.aiSummary && <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{rec.aiSummary}</p>}
                                                </div>
                                                {rec.aiSummary && (
                                                    <span className="text-xs bg-purple-50 text-purple-600 border border-purple-100 px-2 py-0.5 rounded-full font-semibold shrink-0">AI</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
