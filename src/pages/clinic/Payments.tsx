import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Plus, X, Download, CheckCircle, Clock, AlertCircle, Search, Receipt, IndianRupee } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { Payment } from '../../types';
import { clsx } from 'clsx';

type StatusFilter = 'all' | 'PENDING' | 'PAID' | 'FAILED';

const STATUS_CONFIG = {
    PENDING: { label: 'Pending', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    PAID: { label: 'Paid', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    FAILED: { label: 'Failed', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200' },
    REFUNDED: { label: 'Refunded', icon: AlertCircle, color: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200' },
};

interface InvoiceForm {
    petId: string;
    appointmentId: string;
    amount: string;
    description: string;
    items: { label: string; qty: number; rate: number }[];
}

const emptyItem = () => ({ label: '', qty: 1, rate: 0 });

export const ClinicPayments = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [showCreate, setShowCreate] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [clinicId, setClinicId] = useState<string>('');

    const [form, setForm] = useState<InvoiceForm>({
        petId: '',
        appointmentId: '',
        amount: '',
        description: '',
        items: [emptyItem()],
    });

    const loadPayments = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const clinicRes = await apiClient.get('/clinics/mine');
            const id = clinicRes.data.clinic?.id;
            setClinicId(id || '');
            if (!id) { setIsLoading(false); return; }
            const res = await apiClient.get(`/payments?clinicId=${id}`);
            setPayments(res.data.payments || []);
        } catch {
            showToast('Failed to load payments', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadPayments(); }, [loadPayments]);

    const addItem = () => setForm(f => ({ ...f, items: [...f.items, emptyItem()] }));
    const removeItem = (idx: number) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
    const updateItem = (idx: number, field: string, value: string | number) => {
        setForm(f => ({
            ...f,
            items: f.items.map((item, i) => i === idx ? { ...item, [field]: value } : item),
        }));
    };

    const totalAmount = form.items.reduce((sum, item) => sum + (item.qty * item.rate), 0);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clinicId) return;
        setIsCreating(true);
        try {
            const res = await apiClient.post('/payments/create-order', {
                clinicId,
                petId: form.petId || undefined,
                appointmentId: form.appointmentId || undefined,
                amount: totalAmount || parseFloat(form.amount),
                description: form.description,
                items: form.items.filter(i => i.label),
            });
            setPayments(prev => [res.data.payment, ...prev]);
            setShowCreate(false);
            setForm({ petId: '', appointmentId: '', amount: '', description: '', items: [emptyItem()] });
            showToast('Invoice created successfully!', 'success');
        } catch {
            showToast('Failed to create invoice', 'error');
        } finally {
            setIsCreating(false);
        }
    };

    const filtered = payments.filter(p => {
        const matchStatus = statusFilter === 'all' || p.status === statusFilter;
        const matchSearch = !search ||
            (p.id && p.id.toLowerCase().includes(search.toLowerCase())) ||
            (p.razorpayOrderId && p.razorpayOrderId.toLowerCase().includes(search.toLowerCase()));
        return matchStatus && matchSearch;
    });

    const totalRevenue = payments.filter(p => p.status === 'PAID').reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = payments.filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
    const paidCount = payments.filter(p => p.status === 'PAID').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Invoice generation and payment history</p>
                </div>
                <button
                    onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-emerald-900/20 transition-colors"
                >
                    <Plus size={18} /> Create Invoice
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Pending', value: `₹${pendingAmount.toLocaleString('en-IN')}`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Paid Invoices', value: paidCount, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Total Invoices', value: payments.length, icon: Receipt, color: 'text-slate-600', bg: 'bg-slate-100' },
                ].map(stat => (
                    <div key={stat.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                        <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center mb-3', stat.bg)}>
                            <stat.icon size={18} className={stat.color} />
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by order ID..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 bg-white"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'PAID', 'PENDING', 'FAILED'] as StatusFilter[]).map(s => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={clsx(
                                'px-3 py-2 rounded-xl text-sm font-medium transition-all capitalize',
                                statusFilter === s ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            )}
                        >
                            {s === 'all' ? 'All' : STATUS_CONFIG[s as keyof typeof STATUS_CONFIG]?.label || s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Payments Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <CreditCard size={28} className="text-slate-400" />
                    </div>
                    <p className="text-slate-500 font-medium">No payments found</p>
                    <button onClick={() => setShowCreate(true)} className="mt-3 text-emerald-600 text-sm font-semibold hover:underline">
                        + Create first invoice
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs text-slate-500 font-medium">
                                    <th className="text-left px-6 py-4">Order ID</th>
                                    <th className="text-left px-6 py-4">Date</th>
                                    <th className="text-left px-6 py-4">Type</th>
                                    <th className="text-right px-6 py-4">Amount</th>
                                    <th className="text-center px-6 py-4">Status</th>
                                    <th className="text-center px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.map(payment => {
                                    const status = STATUS_CONFIG[payment.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PENDING;
                                    const StatusIcon = status.icon;
                                    return (
                                        <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-slate-800 font-mono text-xs">{payment.razorpayOrderId || `INV-${payment.id.slice(-8).toUpperCase()}`}</p>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {new Date(payment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 capitalize">
                                                {payment.type?.toLowerCase().replace('_', ' ') || 'consultation'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="font-bold text-slate-800">₹{payment.amount.toLocaleString('en-IN')}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={clsx('flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold mx-auto w-fit border', status.bg, status.color, status.border)}>
                                                    <StatusIcon size={12} />
                                                    {status.label}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-emerald-100 hover:text-emerald-600 transition-colors"
                                                        title="Download invoice"
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create Invoice Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl">
                            <h2 className="text-lg font-bold text-slate-800">Create Invoice</h2>
                            <button onClick={() => setShowCreate(false)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                                <input
                                    value={form.description}
                                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    placeholder="e.g. Consultation + Vaccination"
                                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm"
                                    required
                                />
                            </div>

                            {/* Line Items */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-slate-700">Line Items</label>
                                    <button type="button" onClick={addItem} className="text-sm text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1">
                                        <Plus size={14} /> Add Item
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {form.items.map((item, idx) => (
                                        <div key={idx} className="flex gap-2 items-center">
                                            <input
                                                value={item.label}
                                                onChange={e => updateItem(idx, 'label', e.target.value)}
                                                placeholder="Service / item"
                                                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-400 text-sm"
                                            />
                                            <input
                                                type="number"
                                                value={item.qty}
                                                onChange={e => updateItem(idx, 'qty', parseInt(e.target.value) || 1)}
                                                min={1}
                                                className="w-16 px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-400 text-sm text-center"
                                                placeholder="Qty"
                                            />
                                            <input
                                                type="number"
                                                value={item.rate || ''}
                                                onChange={e => updateItem(idx, 'rate', parseFloat(e.target.value) || 0)}
                                                min={0}
                                                className="w-24 px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-400 text-sm"
                                                placeholder="₹ Rate"
                                            />
                                            {form.items.length > 1 && (
                                                <button type="button" onClick={() => removeItem(idx)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50">
                                                    <X size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <span className="text-sm font-medium text-emerald-800">Total Amount</span>
                                    <span className="text-lg font-bold text-emerald-700">₹{totalAmount.toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isCreating || totalAmount === 0}
                                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm disabled:opacity-60 transition-colors"
                                >
                                    {isCreating ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                            Creating...
                                        </span>
                                    ) : 'Create Invoice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
