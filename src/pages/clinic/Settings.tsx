import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { useToast } from '../../components/Toast';
import { Clinic } from '../../types';
import { Building2, CreditCard, Bell, Check, Crown } from 'lucide-react';
import { clsx } from 'clsx';

type Tab = 'profile' | 'subscription' | 'notifications';

export const ClinicSettings = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [tab, setTab] = useState<Tab>('profile');
    const [clinic, setClinic] = useState<Clinic | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    // Profile form
    const [form, setForm] = useState({ name: '', city: '', area: '', address: '', phone: '', description: '', is24x7: false, hasEmergency: false });

    // Notification toggles
    const [notifEmail, setNotifEmail] = useState(true);

    useEffect(() => {
        if (!user) return;
        api.getClinicByOwnerId(user.id).then(c => {
            if (c) {
                setClinic(c);
                setForm({
                    name: c.name, city: c.city, area: c.area || '',
                    address: c.address || '', phone: c.phone,
                    description: c.description || '',
                    is24x7: c.is24x7, hasEmergency: c.hasEmergency,
                });
            }
            setLoading(false);
        });
    }, [user]);

    const saveProfile = async () => {
        if (!clinic) return;
        setSaving(true);
        try {
            const updated = await api.updateClinic(clinic.id, form);
            setClinic(updated);
            showToast('Clinic profile saved!');
        } finally {
            setSaving(false);
        }
    };

    const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'profile', label: 'Clinic Profile', icon: Building2 },
        { id: 'subscription', label: 'Subscription', icon: CreditCard },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" />
        </div>
    );

    if (!clinic) return (
        <div className="text-center py-16 text-slate-500">No clinic found for this account.</div>
    );

    return (
        <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-bold text-slate-800">Settings</h1>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
                {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                            tab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
                        <t.icon size={15} />
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab 1: Profile */}
            {tab === 'profile' && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
                    {[
                        { label: 'Clinic Name', key: 'name', placeholder: 'Happy Paws Clinic' },
                        { label: 'City', key: 'city', placeholder: 'Delhi' },
                        { label: 'Area / Locality', key: 'area', placeholder: 'Vasant Vihar' },
                        { label: 'Full Address', key: 'address', placeholder: '123, Main Road...' },
                        { label: 'Phone', key: 'phone', placeholder: '+91 98765 43210' },
                    ].map(field => (
                        <div key={field.key}>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{field.label}</label>
                            <input
                                value={(form as any)[field.key]}
                                onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                                placeholder={field.placeholder}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none text-slate-800"
                            />
                        </div>
                    ))}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea
                            value={form.description}
                            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            rows={3}
                            placeholder="Describe your clinic's specialties and services..."
                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:border-emerald-400 outline-none text-slate-800 resize-none"
                        />
                    </div>
                    <div className="flex gap-4">
                        {[
                            { key: 'is24x7', label: '24×7 Open' },
                            { key: 'hasEmergency', label: 'Emergency Care' },
                        ].map(toggle => (
                            <div key={toggle.key} className="flex items-center justify-between flex-1 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-sm font-semibold text-slate-700">{toggle.label}</span>
                                <button onClick={() => setForm(f => ({ ...f, [toggle.key]: !(f as any)[toggle.key] }))}
                                    className={clsx("w-12 h-6 rounded-full transition-colors relative",
                                        (form as any)[toggle.key] ? 'bg-emerald-500' : 'bg-slate-300')}>
                                    <span className={clsx("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all",
                                        (form as any)[toggle.key] ? 'left-[26px]' : 'left-0.5')} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button onClick={saveProfile} disabled={saving}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition-colors disabled:opacity-60">
                        <Check size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            )}

            {/* Tab 2: Subscription */}
            {tab === 'subscription' && (
                <div className="space-y-4">
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-sm font-bold px-3 py-1 rounded-full">
                                    📋 Basic Plan
                                </span>
                            </div>
                            <div className="text-right text-sm text-slate-500">
                                <p>Plan started: Jan 1, 2026</p>
                                <p>Renews: Apr 1, 2026</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-slate-100">
                                        <th className="text-left py-2 font-semibold text-slate-600">Feature</th>
                                        <th className="text-center py-2 font-semibold text-slate-600">Basic</th>
                                        <th className="text-center py-2 font-semibold text-emerald-600">Pro</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {[
                                        ['Active Patients', '50', 'Unlimited'],
                                        ['AI Reports / month', '10', 'Unlimited'],
                                        ['App Reminders', '✅', '✅'],
                                        ['Bulk Recall Engine', '—', '✅'],
                                        ['Priority Vet Listing', '—', '✅'],
                                        ['WhatsApp Reminders', '—', 'Coming soon'],
                                    ].map(([feature, basic, pro]) => (
                                        <tr key={feature}>
                                            <td className="py-2.5 text-slate-700">{feature}</td>
                                            <td className="py-2.5 text-center text-slate-500">{basic}</td>
                                            <td className="py-2.5 text-center font-semibold text-emerald-700">{pro}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button onClick={() => setShowUpgradeModal(true)}
                            className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-200 hover:shadow-emerald-300 transition-all">
                            <Crown size={18} /> Upgrade to Pro
                        </button>
                    </div>
                </div>
            )}

            {/* Tab 3: Notifications */}
            {tab === 'notifications' && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
                    {[
                        { label: 'Email reminders to patients', sub: 'Send appointment and vaccine reminders via email', active: notifEmail, toggle: () => setNotifEmail(!notifEmail), enabled: true },
                        { label: 'SMS alerts', sub: 'Coming soon', active: false, toggle: () => { }, enabled: false },
                        { label: 'WhatsApp alerts', sub: 'Coming soon', active: false, toggle: () => { }, enabled: false },
                    ].map(item => (
                        <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50">
                            <div>
                                <p className={clsx("font-semibold text-sm", !item.enabled && "text-slate-400")}>{item.label}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                            </div>
                            <button disabled={!item.enabled} onClick={item.toggle}
                                className={clsx("w-12 h-6 rounded-full transition-colors relative",
                                    !item.enabled ? 'bg-slate-200 opacity-50 cursor-not-allowed' :
                                        item.active ? 'bg-emerald-500' : 'bg-slate-300')}>
                                <span className={clsx("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all",
                                    item.active && item.enabled ? 'left-[26px]' : 'left-0.5')} />
                            </button>
                        </div>
                    ))}
                    <button onClick={() => showToast('Notification preferences saved!')}
                        className="flex items-center gap-2 bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors">
                        <Check size={16} /> Save
                    </button>
                </div>
            )}

            {/* Upgrade Modal */}
            {showUpgradeModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-8 text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-200">
                            <Crown size={32} className="text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Upgrade to Pro</h2>
                        <p className="text-slate-500 text-sm mb-6">Unlock unlimited patients, AI reports, bulk recall, and priority listing in the Vet Directory.</p>
                        <div className="bg-emerald-50 rounded-2xl p-4 mb-6 border border-emerald-100">
                            <p className="text-emerald-800 font-semibold text-sm">We'll get in touch within 24 hours to set up your Pro account.</p>
                        </div>
                        <button onClick={() => { setShowUpgradeModal(false); showToast("We'll contact you soon about upgrading to Pro! 🎉"); }}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors">
                            Request Upgrade
                        </button>
                        <button onClick={() => setShowUpgradeModal(false)} className="mt-3 text-sm text-slate-400 hover:text-slate-600 w-full">
                            Maybe later
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
