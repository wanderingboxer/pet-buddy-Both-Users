import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { Pet, HealthRecord, Clinic, Appointment, Reminder } from '../../types';
import { Calendar, Bell, Users, TrendingUp, Clock, CheckCircle, AlertCircle, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export const ClinicDashboard = () => {
    const { user } = useAuthStore();
    const [clinic, setClinic] = useState<Clinic | null>(null);
    const [patients, setPatients] = useState<Pet[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const c = await api.getClinicByOwnerId(user.id);
            if (c) {
                setClinic(c);
                const [p, a, r] = await Promise.all([
                    api.getPetsByClinic(c.id),
                    api.getAppointments({ clinicId: c.id }),
                    api.getReminders({ clinicId: c.id }),
                ]);
                setPatients(p);
                setAppointments(a);
                setReminders(r.filter(rem => rem.status === 'pending'));
            }
            setLoading(false);
        };
        load();
    }, [user]);

    const todayAppts = appointments.filter(a => isToday(a.datetime) && a.status !== 'cancelled');
    const upcomingAppts = appointments.filter(a => new Date(a.datetime) > new Date() && a.status !== 'cancelled' && a.status !== 'completed').slice(0, 5);
    const dueReminders = reminders.filter(r => new Date(r.dueAt) <= new Date(Date.now() + 7 * 86400000)).slice(0, 5);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" /></div>;

    if (!clinic) return (
        <div className="text-center p-12 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <span className="text-5xl block mb-4">🏥</span>
            <h2 className="text-xl font-bold text-slate-700 mb-2">No Clinic Profile Found</h2>
            <p className="text-slate-500 mb-6">You haven't set up your clinic profile yet. Please complete onboarding.</p>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Clinic Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-200/50">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-emerald-200 text-sm font-medium">Welcome back, Dr. {user?.name?.split(' ').slice(-1)[0]}</p>
                        <h1 className="text-2xl font-bold mt-1">{clinic.name}</h1>
                        <p className="text-emerald-100 text-sm mt-1">{clinic.area}, {clinic.city}</p>
                        <div className="flex items-center gap-4 mt-3">
                            {clinic.is24x7 && <span className="text-xs bg-white/20 text-white px-2.5 py-1 rounded-full font-medium">24x7 Open</span>}
                            {clinic.hasEmergency && <span className="text-xs bg-white/20 text-white px-2.5 py-1 rounded-full font-medium">🚨 Emergency</span>}
                        </div>
                    </div>
                    <div className="text-4xl select-none">🏥</div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Today's Appts", value: todayAppts.length, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Total Patients', value: patients.length, icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Due Reminders', value: dueReminders.length, icon: Bell, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'This Month', value: appointments.filter(a => new Date(a.datetime).getMonth() === new Date().getMonth()).length, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50' },
                ].map(stat => (
                    <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                        <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                            <stat.icon size={20} className={stat.color} />
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Schedule */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={18} className="text-blue-500" /> Today's Schedule</h2>
                        <Link to="/clinic/appointments" className="text-xs text-emerald-600 font-semibold hover:underline">View All</Link>
                    </div>
                    {todayAppts.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">
                            <CheckCircle className="mx-auto mb-2 text-slate-300" size={28} />
                            <p className="text-sm">No appointments today</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {todayAppts.map(appt => {
                                const pet = patients.find(p => p.id === appt.petId);
                                return (
                                    <div key={appt.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                                        {pet && <img src={pet.avatar} alt={pet.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800 text-sm">{pet?.name || 'Unknown Pet'}</p>
                                            <p className="text-xs text-slate-500">{appt.reason}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-semibold text-slate-800">{formatTime(appt.datetime)}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${appt.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                {appt.status}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Due Reminders */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2"><Bell size={18} className="text-amber-500" /> Due Soon</h2>
                        <Link to="/clinic/reminders" className="text-xs text-emerald-600 font-semibold hover:underline">Recall Engine</Link>
                    </div>
                    {dueReminders.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">
                            <CheckCircle className="mx-auto mb-2 text-slate-300" size={28} />
                            <p className="text-sm">No reminders due this week</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {dueReminders.map(rem => {
                                const pet = patients.find(p => p.id === rem.petId);
                                const overdue = new Date(rem.dueAt) < new Date();
                                return (
                                    <div key={rem.id} className={`flex items-center gap-3 p-3 rounded-xl ${overdue ? 'bg-rose-50 border border-rose-100' : 'bg-slate-50'}`}>
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${overdue ? 'bg-rose-100' : 'bg-amber-100'}`}>
                                            <AlertCircle size={16} className={overdue ? 'text-rose-500' : 'text-amber-500'} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800 text-sm">{rem.title}</p>
                                            <p className="text-xs text-slate-500">{pet?.name} · {formatDate(rem.dueAt)}</p>
                                        </div>
                                        {overdue && <span className="text-xs text-rose-600 font-semibold shrink-0">Overdue</span>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Patients */}
            {patients.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2"><Users size={18} className="text-emerald-500" /> Active Patients</h2>
                        <Link to="/clinic/patients" className="text-xs text-emerald-600 font-semibold hover:underline flex items-center gap-1">
                            See All <ChevronRight size={14} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {patients.slice(0, 8).map(pet => (
                            <div key={pet.id} className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl">
                                <img src={pet.avatar} alt={pet.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                                <div className="min-w-0">
                                    <p className="font-semibold text-slate-800 text-xs truncate">{pet.name}</p>
                                    <p className="text-slate-400 text-xs truncate">{pet.species} · {pet.age}y</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
