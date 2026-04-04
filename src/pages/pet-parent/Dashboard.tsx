import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Pet, Appointment, Reminder } from '../../types';
import { PawPrint, Calendar, Bell, ChevronRight, Heart, Stethoscope, Droplets, AlertCircle, Sparkles } from 'lucide-react';

const HEALTH_TIPS = [
    { icon: Droplets, title: 'Hydration Matters', body: 'Cats often don\'t drink enough water. Try a fountain to encourage hydration and prevent kidney issues.', color: 'bg-blue-50 text-blue-600', border: 'border-blue-100' },
    { icon: Heart, title: 'Senior Dog Diet', body: 'Older dogs (7+) need fewer calories but more protein. Consider switching to a senior-specific kibble.', color: 'bg-rose-50 text-rose-600', border: 'border-rose-100' },
    { icon: AlertCircle, title: 'Tick Season Alert', body: 'Monsoon brings ticks! Check your pet\'s paws and ears after every walk. Tick fever is preventable.', color: 'bg-amber-50 text-amber-600', border: 'border-amber-100' },
    { icon: Stethoscope, title: 'Deworming Schedule', body: 'Adult dogs should be dewormed every 3 months. Have you marked your calendar?', color: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-100' },
];

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const isOverdue = (dueAt: string) => new Date(dueAt) < new Date();
const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);

export const PetParentDashboard = () => {
    const { user } = useAuthStore();
    const [pets, setPets] = useState<Pet[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [loading, setLoading] = useState(true);
    const [tipIdx, setTipIdx] = useState(0);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const [p, a, r] = await Promise.all([
                api.getPetsByOwner(user.id),
                api.getAppointments({ userId: user.id }),
                api.getReminders({ userId: user.id }),
            ]);
            setPets(p);
            setAppointments(a.filter(a => a.status !== 'cancelled' && a.status !== 'completed').slice(0, 5));
            setReminders(r.filter(r => r.status === 'pending').slice(0, 5));
            setLoading(false);
        };
        load();
    }, [user]);

    const tip = HEALTH_TIPS[tipIdx];
    const TipIcon = tip.icon;

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-3xl p-6 text-white shadow-lg shadow-orange-200">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-orange-100 text-sm font-medium">Good {new Date().getHours() < 12 ? 'Morning' : 'Evening'} 👋</p>
                        <h1 className="text-2xl font-bold mt-1">{user?.name?.split(' ')[0] || 'there'}!</h1>
                        <p className="text-orange-100 mt-1 text-sm">
                            {pets.length === 0 ? 'Add your first pet to get started.' : `You have ${pets.length} pet${pets.length > 1 ? 's' : ''} in your care.`}
                        </p>
                    </div>
                    <div className="text-6xl select-none">🐾</div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                    <PawPrint className="mx-auto text-orange-400 mb-2" size={22} />
                    <p className="text-2xl font-bold text-slate-800">{pets.length}</p>
                    <p className="text-xs text-slate-500 mt-0.5">My Pets</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                    <Calendar className="mx-auto text-blue-400 mb-2" size={22} />
                    <p className="text-2xl font-bold text-slate-800">{appointments.length}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Upcoming</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                    <Bell className="mx-auto text-amber-400 mb-2" size={22} />
                    <p className="text-2xl font-bold text-slate-800">{reminders.length}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Reminders</p>
                </div>
            </div>

            {/* My Pets */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800">My Pets</h2>
                    <Link to="/app/pets" className="text-sm text-orange-500 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                        Manage <ChevronRight size={16} />
                    </Link>
                </div>
                {pets.length === 0 ? (
                    <Link to="/app/pets" className="block bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-orange-300 transition-colors">
                        <PawPrint className="mx-auto text-slate-300 mb-3" size={36} />
                        <p className="font-semibold text-slate-600">Add your first pet</p>
                        <p className="text-sm text-slate-400 mt-1">Start tracking health records and appointments</p>
                    </Link>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {pets.map(pet => (
                            <Link to={`/app/pets/${pet.id}`} key={pet.id}
                                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md hover:border-orange-200 transition-all">
                                <img src={pet.avatar} alt={pet.name} className="w-14 h-14 rounded-xl object-cover shadow-sm" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800">{pet.name}</p>
                                    <p className="text-sm text-slate-500">{pet.species} · {pet.breed}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">{pet.age} yrs · {pet.weight} kg</p>
                                </div>
                                {pet.primaryClinicId && (
                                    <span className="text-xs px-2 py-1 bg-emerald-50 text-emerald-600 rounded-full font-medium whitespace-nowrap border border-emerald-100">Primary Clinic</span>
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Upcoming Appointments */}
            {appointments.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-slate-800">Upcoming Appointments</h2>
                    </div>
                    <div className="space-y-3">
                        {appointments.map(appt => {
                            const pet = pets.find(p => p.id === appt.petId);
                            return (
                                <div key={appt.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                                        <Calendar className="text-blue-500" size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-800">{appt.reason}</p>
                                        <p className="text-sm text-slate-500">{pet?.name} · {formatDate(appt.datetime)}, {formatTime(appt.datetime)}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${appt.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                        {appt.status}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Due Reminders */}
            {reminders.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-slate-800">Due Reminders</h2>
                    </div>
                    <div className="space-y-3">
                        {reminders.map(rem => {
                            const pet = pets.find(p => p.id === rem.petId);
                            const due = daysUntil(rem.dueAt);
                            const overdue = due < 0;
                            return (
                                <div key={rem.id} className={`bg-white rounded-2xl p-4 shadow-sm border flex items-center gap-4 ${overdue ? 'border-rose-100' : 'border-slate-100'}`}>
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${overdue ? 'bg-rose-50' : 'bg-amber-50'}`}>
                                        <Bell className={overdue ? 'text-rose-500' : 'text-amber-500'} size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-800">{rem.title}</p>
                                        <p className="text-sm text-slate-500">{pet?.name} · {formatDate(rem.dueAt)}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ${overdue ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                                        {overdue ? `${Math.abs(due)}d overdue` : due === 0 ? 'Today' : `In ${due}d`}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Health Tip Card */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Sparkles size={18} className="text-orange-400" /> Health Tips
                    </h2>
                    <button onClick={() => setTipIdx((tipIdx + 1) % HEALTH_TIPS.length)} className="text-sm text-orange-500 font-semibold">Next tip →</button>
                </div>
                <div className={`${tip.color} ${tip.border} border rounded-2xl p-5`}>
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm shrink-0">
                            <TipIcon size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">{tip.title}</p>
                            <p className="text-sm text-slate-600 mt-1 leading-relaxed">{tip.body}</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
