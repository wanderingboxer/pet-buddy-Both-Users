import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Package, Plus, X, Search, AlertTriangle, Camera, BarChart2, ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { InventoryItem } from '../../types';
import { clsx } from 'clsx';

const CATEGORIES = ['Vaccine', 'Medicine', 'Antibiotic', 'Supplement', 'Equipment', 'Consumable', 'Other'];
const UNITS = ['units', 'vials', 'tablets', 'ml', 'mg', 'bottles', 'boxes', 'strips'];

export const ClinicInventory = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [clinicId, setClinicId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [showAdd, setShowAdd] = useState(false);
    const [showMovement, setShowMovement] = useState<InventoryItem | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const scannerRef = useRef<any>(null);

    const [form, setForm] = useState({
        name: '', barcode: '', category: 'Medicine', quantity: 0, unit: 'units',
        reorderLevel: 10, costPrice: '', sellingPrice: '', expiryDate: '', supplier: ''
    });
    const [movementForm, setMovementForm] = useState({ type: 'IN' as 'IN' | 'OUT' | 'ADJUSTMENT', quantity: '', reason: '' });

    const loadData = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const clinicRes = await apiClient.get('/clinics/mine');
            const cid = clinicRes.data.clinic?.id;
            if (!cid) { setIsLoading(false); return; }
            setClinicId(cid);
            const res = await apiClient.get(`/inventory?clinicId=${cid}`);
            setItems(res.data.items || []);
        } catch {
            showToast('Failed to load inventory', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await apiClient.post('/inventory', {
                ...form,
                clinicId,
                quantity: Number(form.quantity),
                reorderLevel: Number(form.reorderLevel),
                costPrice: form.costPrice ? Number(form.costPrice) : undefined,
                sellingPrice: form.sellingPrice ? Number(form.sellingPrice) : undefined,
                expiryDate: form.expiryDate || undefined,
            });
            setItems(prev => [res.data.item, ...prev]);
            setShowAdd(false);
            setForm({ name: '', barcode: '', category: 'Medicine', quantity: 0, unit: 'units', reorderLevel: 10, costPrice: '', sellingPrice: '', expiryDate: '', supplier: '' });
            showToast('Item added to inventory', 'success');
        } catch (err: any) {
            showToast(err.response?.data?.error || 'Failed to add item', 'error');
        }
    };

    const handleMovement = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!showMovement) return;
        try {
            const res = await apiClient.post(`/inventory/${showMovement.id}/movement`, {
                ...movementForm,
                quantity: Number(movementForm.quantity),
            });
            setItems(prev => prev.map(item => item.id === showMovement.id ? res.data.item : item));
            setShowMovement(null);
            setMovementForm({ type: 'IN', quantity: '', reason: '' });
            showToast('Stock updated', 'success');
        } catch {
            showToast('Failed to update stock', 'error');
        }
    };

    const startBarcodeScanner = async () => {
        try {
            const { BrowserQRCodeReader } = await import('@zxing/browser');
            setIsScanning(true);
            const codeReader = new BrowserQRCodeReader();
            scannerRef.current = codeReader;

            const devices = await BrowserQRCodeReader.listVideoInputDevices();
            const deviceId = devices[devices.length - 1]?.deviceId; // prefer rear camera

            const result = await codeReader.decodeFromVideoDevice(deviceId || undefined, videoRef.current!, async (result, err) => {
                if (result) {
                    const barcode = result.getText();
                    scannerRef.current?.reset?.();
                    setIsScanning(false);

                    // Look up barcode
                    const res = await apiClient.post('/inventory/scan', { barcode, clinicId });
                    if (res.data.found) {
                        showToast(`Found: ${res.data.item.name}`, 'info');
                        setShowMovement(res.data.item);
                    } else {
                        setForm(f => ({ ...f, barcode }));
                        setShowAdd(true);
                        showToast('New item - please fill in details', 'info');
                    }
                }
            });
        } catch {
            setIsScanning(false);
            showToast('Camera access denied or barcode scanner not available', 'error');
        }
    };

    const stopScanning = () => {
        scannerRef.current?.reset?.();
        setIsScanning(false);
    };

    const filtered = items.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || (item.barcode || '').includes(search);
        const matchCat = filterCategory === 'all' || item.category === filterCategory;
        return matchSearch && matchCat;
    });

    const lowStockItems = items.filter(i => i.isLowStock);
    const totalValue = items.reduce((sum, i) => sum + (i.quantity * (i.sellingPrice || 0)), 0);
    const expiringItems = items.filter(i => i.expiryDate && (new Date(i.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 30);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Inventory</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Manage clinic stock, medicines, and supplies</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={startBarcodeScanner}
                        className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-700"
                    >
                        <Camera size={16} /> Scan Barcode
                    </button>
                    <button
                        onClick={() => setShowAdd(true)}
                        className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-700 shadow-lg shadow-emerald-900/20"
                    >
                        <Plus size={16} /> Add Item
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Items', value: items.length, color: 'text-slate-700', bg: 'bg-slate-50' },
                    { label: 'Low Stock', value: lowStockItems.length, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'Expiring Soon', value: expiringItems.length, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Stock Value', value: `₹${totalValue.toLocaleString('en-IN')}`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                ].map(stat => (
                    <div key={stat.label} className={clsx('rounded-2xl p-4', stat.bg)}>
                        <p className={clsx('text-xl font-bold', stat.color)}>{stat.value}</p>
                        <p className="text-sm text-slate-500 font-medium mt-0.5">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Low Stock Alert */}
            {lowStockItems.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                    <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-red-800 text-sm">{lowStockItems.length} item{lowStockItems.length > 1 ? 's' : ''} below reorder level</p>
                        <p className="text-red-600 text-xs mt-0.5">{lowStockItems.slice(0, 3).map(i => i.name).join(', ')}{lowStockItems.length > 3 ? ` +${lowStockItems.length - 3} more` : ''}</p>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items or barcode..." className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 bg-white" />
                </div>
                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 bg-white">
                    <option value="all">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Items Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-16 bg-white rounded-2xl">
                    <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                    <Package className="mx-auto mb-3 text-slate-300" size={40} />
                    <p className="text-slate-500 font-medium">No items found</p>
                    <button onClick={() => setShowAdd(true)} className="mt-3 text-emerald-600 text-sm font-semibold hover:underline">+ Add first item</button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 font-medium text-xs uppercase tracking-wide">
                                    <th className="text-left px-4 py-3">Item</th>
                                    <th className="text-left px-4 py-3 hidden md:table-cell">Category</th>
                                    <th className="text-center px-4 py-3">Qty</th>
                                    <th className="text-left px-4 py-3 hidden md:table-cell">Unit</th>
                                    <th className="text-left px-4 py-3 hidden lg:table-cell">Expiry</th>
                                    <th className="text-center px-4 py-3">Status</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.map(item => (
                                    <tr key={item.id} className={clsx('hover:bg-slate-50/50 transition-colors', item.isLowStock && 'bg-red-50/30')}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-800">{item.name}</p>
                                            {item.barcode && <p className="text-xs text-slate-400 font-mono">{item.barcode}</p>}
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell">
                                            <span className="px-2 py-0.5 bg-slate-100 rounded-full text-xs text-slate-600">{item.category}</span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={clsx('font-bold', item.isLowStock ? 'text-red-600' : item.quantity === 0 ? 'text-slate-400' : 'text-slate-800')}>
                                                {item.quantity}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-slate-500">{item.unit}</td>
                                        <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                                            {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {item.isLowStock ? (
                                                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Low</span>
                                            ) : item.quantity === 0 ? (
                                                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Empty</span>
                                            ) : (
                                                <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">OK</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button onClick={() => setShowMovement(item)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-emerald-100 hover:text-emerald-600 transition-colors">
                                                <BarChart2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Barcode Scanner Modal */}
            {isScanning && (
                <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center">
                    <div className="relative w-full max-w-sm aspect-square">
                        <video ref={videoRef} className="w-full h-full object-cover rounded-2xl" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-48 h-48 border-2 border-white/70 rounded-xl" />
                        </div>
                    </div>
                    <p className="text-white mt-4 text-sm font-medium">Align barcode with the frame</p>
                    <button onClick={stopScanning} className="mt-4 px-6 py-2.5 bg-white/20 text-white rounded-xl font-semibold text-sm hover:bg-white/30">
                        Cancel
                    </button>
                </div>
            )}

            {/* Add Item Modal */}
            {showAdd && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl">
                            <h2 className="text-lg font-bold text-slate-800">Add Inventory Item</h2>
                            <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleAddItem} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Item Name</label>
                                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" required placeholder="e.g. Amoxicillin 250mg" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm bg-white">
                                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Barcode (optional)</label>
                                    <input value={form.barcode} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm font-mono" placeholder="Scan or enter" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity</label>
                                    <input type="number" min="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Unit</label>
                                    <select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm bg-white">
                                        {UNITS.map(u => <option key={u}>{u}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Reorder At</label>
                                    <input type="number" min="0" value={form.reorderLevel} onChange={e => setForm(f => ({ ...f, reorderLevel: Number(e.target.value) }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Cost Price (₹)</label>
                                    <input type="number" min="0" value={form.costPrice} onChange={e => setForm(f => ({ ...f, costPrice: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Expiry Date</label>
                                    <input type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Supplier (optional)</label>
                                <input value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" placeholder="Supplier name" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700">Add Item</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stock Movement Modal */}
            {showMovement && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Update Stock</h2>
                                <p className="text-sm text-slate-500">{showMovement.name} — {showMovement.quantity} {showMovement.unit} in stock</p>
                            </div>
                            <button onClick={() => setShowMovement(null)} className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleMovement} className="p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-2">
                                {(['IN', 'OUT', 'ADJUSTMENT'] as const).map(type => (
                                    <button key={type} type="button" onClick={() => setMovementForm(f => ({ ...f, type }))} className={clsx('py-2 rounded-xl text-sm font-semibold border-2 transition-all flex items-center justify-center gap-1', movementForm.type === type ? type === 'IN' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : type === 'OUT' ? 'border-red-400 bg-red-50 text-red-700' : 'border-slate-400 bg-slate-50 text-slate-700' : 'border-slate-200 text-slate-500')}>
                                        {type === 'IN' ? <ArrowUp size={14} /> : type === 'OUT' ? <ArrowDown size={14} /> : <RefreshCw size={14} />}
                                        {type}
                                    </button>
                                ))}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity</label>
                                <input type="number" min="1" value={movementForm.quantity} onChange={e => setMovementForm(f => ({ ...f, quantity: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason (optional)</label>
                                <input value={movementForm.reason} onChange={e => setMovementForm(f => ({ ...f, reason: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 text-sm" placeholder={movementForm.type === 'IN' ? 'e.g. Restocked' : 'e.g. Used in consultation'} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowMovement(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
