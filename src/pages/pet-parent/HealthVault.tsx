import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { aiService } from '../../services/ai';
import { Pet, HealthRecord, RecordType } from '../../types';
import { FileText, Upload, X, Sparkles, AlertTriangle, CheckCircle, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { clsx } from 'clsx';

const TYPE_LABELS: Record<RecordType, string> = {
    prescription: 'Prescription', lab_report: 'Lab Report', bill: 'Bill',
    vaccination: 'Vaccination', other: 'Other',
};
const TYPE_COLORS: Record<RecordType, string> = {
    prescription: 'bg-blue-50 text-blue-700 border-blue-100',
    lab_report: 'bg-purple-50 text-purple-700 border-purple-100',
    bill: 'bg-slate-50 text-slate-600 border-slate-200',
    vaccination: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    other: 'bg-amber-50 text-amber-700 border-amber-100',
};

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

interface UploadForm { petId: string; type: RecordType; title: string; date: string; clinicName: string; }
const DEFAULT_UPLOAD: UploadForm = { petId: '', type: 'prescription', title: '', date: new Date().toISOString().split('T')[0], clinicName: '' };

export const HealthVault = () => {
    const { user } = useAuthStore();
    const [pets, setPets] = useState<Pet[]>([]);
    const [records, setRecords] = useState<HealthRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);
    const [form, setForm] = useState<UploadForm>(DEFAULT_UPLOAD);
    const [saving, setSaving] = useState(false);
    const [generatingAI, setGeneratingAI] = useState<string | null>(null);
    const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
    const [filterPet, setFilterPet] = useState('');
    const [filterType, setFilterType] = useState<RecordType | ''>('');

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const p = await api.getPetsByOwner(user.id);
            setPets(p);
            if (p.length > 0) {
                const allRecords = await Promise.all(p.map(pet => api.getHealthRecords(pet.id)));
                setRecords(allRecords.flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            }
            setLoading(false);
        };
        load();
    }, [user]);

    const handleUpload = async () => {
        if (!user || !form.petId || !form.title) return;
        setSaving(true);
        try {
            const newRecord = await api.createHealthRecord({
                petId: form.petId,
                type: form.type,
                date: form.date,
                title: form.title,
                clinicName: form.clinicName || undefined,
                fileUrl: 'https://placehold.co/600x400?text=Document', // Mock URL
                source: 'upload',
            });
            setRecords(prev => [newRecord, ...prev]);
            setShowUpload(false);
            setForm({ ...DEFAULT_UPLOAD, petId: form.petId });
            // Auto-generate AI summary after upload
            generateAI(newRecord);
        } finally {
            setSaving(false);
        }
    };

    const generateAI = async (record: HealthRecord) => {
        const pet = pets.find(p => p.id === record.petId);
        if (!pet) return;
        setGeneratingAI(record.id);
        try {
            const result = await aiService.generateHealthReport(pet, record);
            // Update the records array in-place — panel reads fresh from records, no stale state
            setRecords(prev => prev.map(r =>
                r.id === record.id
                    ? { ...r, aiSummary: result.summary, aiRiskFlags: result.riskFlags }
                    : r
            ));
        } finally {
            setGeneratingAI(null);
        }
    };

    const filteredRecords = records.filter(r => {
        if (filterPet && r.petId !== filterPet) return false;
        if (filterType && r.type !== filterType) return false;
        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Health Vault</h1>
                    <p className="text-slate-500 text-sm mt-1">{records.length} record{records.length !== 1 ? 's' : ''} stored</p>
                </div>
                <button onClick={() => { setShowUpload(true); setForm({ ...DEFAULT_UPLOAD, petId: pets[0]?.id || '' }); }}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-orange-200 transition-all">
                    <Upload size={18} /> Upload
                </button>
            </div>

            {/* Filters */}
            {records.length > 1 && (
                <div className="flex gap-3 flex-wrap">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm">
                        <SlidersHorizontal size={14} className="text-slate-400" />
                        <select value={filterPet} onChange={e => setFilterPet(e.target.value)} className="outline-none text-slate-700 bg-transparent">
                            <option value="">All Pets</option>
                            {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm">
                        <select value={filterType} onChange={e => setFilterType(e.target.value as RecordType | '')} className="outline-none text-slate-700 bg-transparent">
                            <option value="">All Types</option>
                            {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" /></div>
            ) : filteredRecords.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12 text-center">
                    <span className="text-6xl block mb-4">📋</span>
                    <h3 className="text-lg font-bold text-slate-700">No records found</h3>
                    <p className="text-slate-500 mt-1 mb-6">Upload prescriptions, lab reports, and more.</p>
                    <button onClick={() => setShowUpload(true)} className="bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold">Upload Record</button>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredRecords.map(rec => {
                        const pet = pets.find(p => p.id === rec.petId);
                        const isGenerating = generatingAI === rec.id;
                        return (
                            <div key={rec.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-4 flex items-center gap-4 cursor-pointer" onClick={() => setSelectedRecordId(selectedRecordId === rec.id ? null : rec.id)}>
                                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-200 shrink-0">
                                        <FileText className="text-slate-500" size={22} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-semibold text-slate-800 truncate">{rec.title}</p>
                                            <span className={clsx("text-xs px-2 py-0.5 rounded-full border font-medium", TYPE_COLORS[rec.type])}>
                                                {TYPE_LABELS[rec.type]}
                                            </span>
                                            {rec.aiSummary && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-100 font-medium">🤖 AI Report</span>}
                                        </div>
                                        <p className="text-sm text-slate-500 mt-0.5">{pet?.name} · {formatDate(rec.date)} {rec.clinicName && `· ${rec.clinicName}`}</p>
                                    </div>
                                    <ChevronDown size={18} className={clsx("text-slate-400 transition-transform shrink-0", selectedRecordId === rec.id && 'rotate-180')} />
                                </div>

                                {selectedRecordId === rec.id && (
                                    <div className="border-t border-slate-100 px-4 pb-4 space-y-4 pt-4 bg-slate-50/50">
                                        {rec.aiSummary ? (
                                            <div className="space-y-3">
                                                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                                                    <p className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                                        <Sparkles size={12} /> AI Summary
                                                    </p>
                                                    <p className="text-sm text-slate-700 leading-relaxed">{rec.aiSummary}</p>
                                                </div>
                                                {rec.aiRiskFlags && rec.aiRiskFlags.length > 0 && (
                                                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                                                        <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                                            <AlertTriangle size={12} /> Risk Flags
                                                        </p>
                                                        <ul className="space-y-1">
                                                            {rec.aiRiskFlags.map((f, i) => (
                                                                <li key={i} className="text-sm text-amber-800 flex items-center gap-2">
                                                                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0" />
                                                                    {f}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); generateAI(rec); }}
                                                disabled={isGenerating}
                                                className="flex items-center gap-2 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2.5 rounded-xl font-semibold disabled:opacity-70 shadow-sm">
                                                <Sparkles size={16} />
                                                {isGenerating ? 'Generating AI Report...' : 'Generate AI Summary'}
                                            </button>
                                        )}
                                        <a href={rec.fileUrl} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline">
                                            <FileText size={14} /> View Document
                                        </a>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Upload Modal */}
            {showUpload && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">Upload Record</h2>
                            <button onClick={() => setShowUpload(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><X size={16} /></button>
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
                                <label className="block text-sm font-medium text-slate-700 mb-1">Record Type</label>
                                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as RecordType }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none bg-white focus:border-orange-400">
                                    {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title / Description *</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    placeholder="e.g., Annual Blood Panel" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Clinic Name (optional)</label>
                                <input value={form.clinicName} onChange={e => setForm(f => ({ ...f, clinicName: e.target.value }))}
                                    placeholder="e.g., Happy Paws Clinic" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-orange-400 outline-none" />
                            </div>
                            {/* Mock file upload area */}
                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-orange-300 transition-colors">
                                <Upload className="mx-auto text-slate-400 mb-2" size={24} />
                                <p className="text-sm text-slate-600 font-medium">Click to upload or drag & drop</p>
                                <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG supported (mock)</p>
                            </div>

                            <div className="flex items-start gap-2 bg-purple-50 rounded-xl p-3 border border-purple-100">
                                <Sparkles size={16} className="text-purple-500 mt-0.5 shrink-0" />
                                <p className="text-xs text-purple-700">AI will automatically analyze this record after upload and generate a health summary.</p>
                            </div>

                            <button onClick={handleUpload} disabled={saving || !form.petId || !form.title}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-200 transition-all">
                                {saving ? 'Uploading...' : 'Upload & Analyze'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
