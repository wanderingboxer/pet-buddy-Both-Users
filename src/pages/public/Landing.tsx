import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, Sparkles, Users, Heart, ArrowRight, Stethoscope, Shield } from 'lucide-react';

const FEATURES = [
    {
        icon: Sparkles,
        color: 'from-purple-500 to-pink-500',
        bg: 'bg-purple-50',
        title: 'AI Health Records',
        desc: 'Upload lab reports, prescriptions, and vaccination cards. Pet Buddy AI analyses every document and flags risks.',
    },
    {
        icon: Stethoscope,
        color: 'from-emerald-500 to-teal-500',
        bg: 'bg-emerald-50',
        title: 'Multi-Clinic Ecosystem',
        desc: 'Connect to multiple vets across India. All records travel with your pet — no more lost paperwork.',
    },
    {
        icon: Users,
        color: 'from-orange-500 to-amber-500',
        bg: 'bg-orange-50',
        title: 'Community & Adoption',
        desc: 'Join India\'s fastest-growing pet parents community. Find pets for adoption from trusted shelters.',
    },
];

export const Landing = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Nav */}
            <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-orange-200">
                        PB
                    </div>
                    <span className="font-bold text-slate-800 text-lg">Pet Buddy</span>
                </div>
                <div className="flex items-center gap-3">
                    <Link to="/blog" className="text-sm text-slate-600 hover:text-slate-900 font-medium hidden sm:block">Blog</Link>
                    <Link to="/directory" className="text-sm text-slate-600 hover:text-slate-900 font-medium hidden sm:block">Vet Directory</Link>
                    <Link to="/login" className="text-sm bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl font-semibold transition-colors">
                        Sign In
                    </Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="px-6 py-20 md:py-32 text-center max-w-4xl mx-auto">
                <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-100 text-orange-700 text-sm font-semibold px-4 py-2 rounded-full mb-8">
                    <PawPrint size={14} /> India's Smartest Pet Health App
                </div>
                <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight mb-6">
                    Your pet's health,<br />
                    <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                        powered by AI
                    </span>
                </h1>
                <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
                    Health Vault, AI analysis, multi-clinic records, reminders, and a community — all in one app built for Indian pet parents.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                        onClick={() => navigate('/login?role=parent')}
                        className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-4 rounded-2xl shadow-xl shadow-orange-200 hover:shadow-orange-300 transition-all text-base"
                    >
                        <PawPrint size={20} /> I'm a Pet Parent
                        <ArrowRight size={18} />
                    </button>
                    <button
                        onClick={() => navigate('/login?role=vet')}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-bold px-8 py-4 rounded-2xl shadow-lg border border-slate-200 hover:border-emerald-400 transition-all text-base"
                    >
                        <Stethoscope size={20} className="text-emerald-600" /> I'm a Vet / Clinic
                        <ArrowRight size={18} />
                    </button>
                </div>
            </section>

            {/* Features */}
            <section className="px-6 pb-20 max-w-5xl mx-auto">
                <div className="grid md:grid-cols-3 gap-6">
                    {FEATURES.map(f => (
                        <div key={f.title} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                            <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center mb-4`}>
                                <div className={`w-8 h-8 bg-gradient-to-br ${f.color} rounded-xl flex items-center justify-center`}>
                                    <f.icon size={18} className="text-white" />
                                </div>
                            </div>
                            <h3 className="font-bold text-slate-800 text-lg mb-2">{f.title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-100 px-6 py-8">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">PB</div>
                        <span className="font-bold text-slate-600 text-sm">Pet Buddy 2.0</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-slate-500">
                        <Link to="/blog" className="hover:text-slate-800 transition-colors">Blog</Link>
                        <Link to="/directory" className="hover:text-slate-800 transition-colors">Vet Directory</Link>
                        <Link to="/login" className="hover:text-slate-800 transition-colors">Sign In</Link>
                    </div>
                    <p className="text-xs text-slate-400">© 2026 Pet Buddy · Made with ❤️ for Indian pets</p>
                </div>
            </footer>
        </div>
    );
};
