import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Lock, Mail, User, MapPin, PawPrint, Stethoscope } from 'lucide-react';
import { UserRole } from '../../types';

const INDIAN_CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Jaipur', 'Ahmedabad', 'Surat', 'Lucknow', 'Nagpur', 'Indore', 'Bhopal', 'Chandigarh', 'Kochi', 'Guwahati', 'Other'];

export const Register = () => {
    const [role, setRole] = useState<'pet_parent' | 'vet_admin'>('pet_parent');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [city, setCity] = useState('');
    const [error, setError] = useState('');
    const { signup, isLoading, user } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;
        navigate(user.role === 'vet_admin' ? '/clinic' : '/app', { replace: true });
    }, [user]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await signup(name, email, password, role as UserRole, city);
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-orange-200">
                        PB
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Create Your Account</h1>
                    <p className="text-slate-500 mt-1">Join thousands of pet families on Pet Buddy</p>
                </div>

                {/* Role Selector */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <button
                        type="button"
                        onClick={() => setRole('pet_parent')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                            role === 'pet_parent'
                                ? 'border-orange-400 bg-orange-50 text-orange-600'
                                : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                    >
                        <PawPrint size={22} />
                        <span className="font-semibold text-sm">Pet Parent</span>
                        <span className="text-xs text-center leading-tight opacity-70">Manage your pets' health</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('vet_admin')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                            role === 'vet_admin'
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                                : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                    >
                        <Stethoscope size={22} />
                        <span className="font-semibold text-sm">Veterinarian</span>
                        <span className="text-xs text-center leading-tight opacity-70">Run your clinic on Pet Buddy</span>
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-5 border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-slate-800"
                                placeholder={role === 'vet_admin' ? 'Dr. Aayush Nigam' : 'Priya Sharma'}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-slate-800"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-slate-800"
                                placeholder="Minimum 6 characters"
                                minLength={6}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">City</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <select
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-slate-800 bg-white appearance-none"
                                required
                            >
                                <option value="">Select your city</option>
                                {INDIAN_CITIES.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full font-bold py-3 rounded-xl shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60 mt-2 ${
                            role === 'vet_admin'
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'
                                : 'bg-gradient-to-r from-orange-400 to-pink-500 hover:from-orange-500 hover:to-pink-600 text-white shadow-orange-100'
                        }`}
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                Creating account...
                            </span>
                        ) : `Create ${role === 'vet_admin' ? 'Clinic' : ''} Account`}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <Link to="/login" className="text-orange-500 font-semibold hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};
