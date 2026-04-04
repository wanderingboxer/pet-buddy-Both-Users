import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Clinic } from '../../types';
import { Phone, Clock, AlertCircle, SlidersHorizontal, ExternalLink, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { clsx } from 'clsx';

const CITIES = ['All Cities', 'Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Chennai', 'Hyderabad'];

export const PublicDirectory = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterCity, setFilterCity] = useState('All Cities');
    const [filter24x7, setFilter24x7] = useState(false);
    const [filterEmergency, setFilterEmergency] = useState(false);

    useEffect(() => {
        api.getAllClinics().then(c => { setClinics(c); setLoading(false); });
    }, []);

    const filtered = clinics.filter(c => {
        if (filterCity !== 'All Cities' && c.city !== filterCity) return false;
        if (filter24x7 && !c.is24x7) return false;
        if (filterEmergency && !c.hasEmergency) return false;
        return true;
    });

    const handleBook = (clinic: Clinic) => {
        if (!user) navigate('/login?role=parent');
        else navigate('/app/vets');
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Nav */}
            <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow">PB</div>
                    <span className="font-bold text-slate-800">Pet Buddy</span>
                </Link>
                <div className="flex items-center gap-3">
                    <Link to="/blog" className="text-sm text-slate-500 hover:text-slate-800 font-medium hidden sm:block">Blog</Link>
                    <Link to={user ? '/app' : '/login'} className="text-sm bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-orange-700 transition-colors">
                        {user ? 'My Dashboard' : 'Sign In'}
                    </Link>
                </div>
            </nav>

            <div className="max-w-5xl mx-auto px-6 py-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900">Vet Directory</h1>
                    <p className="text-slate-500 mt-2">Find trusted veterinary clinics on Pet Buddy across India</p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 mb-8">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm">
                        <SlidersHorizontal size={14} className="text-slate-400" />
                        <select value={filterCity} onChange={e => setFilterCity(e.target.value)}
                            className="outline-none bg-transparent text-slate-700 font-medium">
                            {CITIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <button onClick={() => setFilter24x7(!filter24x7)}
                        className={clsx("flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors",
                            filter24x7 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 text-slate-600')}>
                        <Clock size={14} /> 24×7
                    </button>
                    <button onClick={() => setFilterEmergency(!filterEmergency)}
                        className={clsx("flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors",
                            filterEmergency ? 'bg-rose-600 text-white border-rose-600' : 'bg-white border-slate-200 text-slate-600')}>
                        <AlertCircle size={14} /> Emergency
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="animate-spin h-10 w-10 border-b-2 border-orange-500 rounded-full" />
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-5">
                        {filtered.map(c => (
                            <div key={c.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                                <div className="h-40 overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-100 relative">
                                    {c.images?.[0] && <img src={c.images[0]} alt={c.name} className="w-full h-full object-cover" />}
                                    <div className="absolute top-3 right-3 flex gap-1.5">
                                        {c.is24x7 && <span className="bg-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-full">24×7</span>}
                                        {c.hasEmergency && <span className="bg-rose-600 text-white text-xs font-bold px-2 py-1 rounded-full">Emergency</span>}
                                    </div>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-bold text-slate-800 text-lg">{c.name}</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">{c.area}, {c.city}</p>
                                    {c.description && <p className="text-xs text-slate-600 mt-2 line-clamp-2">{c.description}</p>}
                                    {c.services && c.services.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-3">
                                            {c.services.slice(0, 3).map(s => (
                                                <span key={s} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{s}</span>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between mt-4">
                                        <a href={`tel:${c.phone}`} className="flex items-center gap-1.5 text-sm text-emerald-700 font-semibold hover:underline">
                                            <Phone size={14} /> {c.phone}
                                        </a>
                                        <button onClick={() => handleBook(c)}
                                            className="flex items-center gap-1.5 text-sm bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl font-semibold transition-colors">
                                            Book via Pet Buddy <ExternalLink size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <footer className="border-t border-slate-100 bg-white mt-16 px-6 py-6 text-center text-sm text-slate-400">
                <Link to="/blog" className="hover:text-slate-700 mr-6">Blog</Link>
                <Link to="/" className="hover:text-slate-700 mr-6">Home</Link>
                <Link to="/login" className="hover:text-slate-700">Sign In</Link>
                <p className="mt-2 text-xs">© 2026 Pet Buddy</p>
            </footer>
        </div>
    );
};
