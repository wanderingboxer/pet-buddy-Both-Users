import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Lock, Mail, PawPrint, Stethoscope } from 'lucide-react';

export const Login = () => {
    const [email, setEmail] = useState('demo@petbuddy.in');
    const [password, setPassword] = useState('123');
    const [error, setError] = useState('');
    const { login, isLoading, user } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    // Pre-fill credentials based on ?role= query param from landing page CTAs
    useEffect(() => {
        const role = searchParams.get('role');
        if (role === 'vet') {
            setEmail('vet@petbuddy.in');
            setPassword('123');
        } else if (role === 'parent') {
            setEmail('demo@petbuddy.in');
            setPassword('123');
        }
    }, [searchParams]);

    // If already logged in, redirect straight to the right portal
    useEffect(() => {
        if (!user) return;
        const from = (location.state as any)?.from?.pathname;
        if (from) { navigate(from, { replace: true }); return; }
        navigate(user.role === 'vet_admin' || user.role === 'clinic_staff' ? '/clinic' : '/app', { replace: true });
    }, [user]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
            // redirect is handled by the useEffect above
        } catch (err: any) {
            setError(err.message || 'Invalid email or password');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-orange-200">
                        PB
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Welcome Back</h1>
                    <p className="text-slate-500">Sign in to Pet Buddy</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all outline-none"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all outline-none"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-200 transition-all transform active:scale-95 flex items-center justify-center"
                    >
                        {isLoading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-8 text-center text-sm text-slate-500">
                    <p className="mb-2">Test Credentials:</p>
                    <div className="flex justify-center gap-4 text-xs">
                        <button onClick={() => { setEmail('demo@petbuddy.in'); setPassword('123'); }} className="text-orange-600 hover:underline">
                            Pet Parent
                        </button>
                        <span className="text-slate-300">|</span>
                        <button onClick={() => { setEmail('vet@petbuddy.in'); setPassword('123'); }} className="text-emerald-600 hover:underline">
                            Vet Admin
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
