
import React, { useState } from 'react';
import { db } from '../store';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    setTimeout(() => {
      try {
        if (isSignUp) {
          db.register(name, email, password);
        } else {
          db.authenticate(email, password);
        }
        setIsLoading(false);
        onLogin();
      } catch (err: any) {
        setIsLoading(false);
        setError(err.message || "Something went wrong");
      }
    }, 800); // Small artificial delay for UX
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-in fade-in zoom-in duration-500">
        
        {/* Left Side - Image/Brand */}
        <div className="md:w-1/2 bg-slate-900 relative p-12 text-white flex flex-col justify-between overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-[100px] opacity-20 -mr-20 -mt-20"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">🐕</span>
              <span className="font-extrabold text-2xl tracking-tight">Pet Buddy</span>
            </div>
            <p className="text-slate-400 text-sm font-medium">India's #1 Pet Care Companion</p>
          </div>

          <div className="relative z-10 mt-12 md:mt-0">
            <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
              Give your pets <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">the best life.</span>
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-sm">📁</div>
                <p className="text-slate-300 text-sm">Secure Health Records Vault</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-sm">✨</div>
                <p className="text-slate-300 text-sm">AI-Powered Health Assistant</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-sm">💉</div>
                <p className="text-slate-300 text-sm">Smart Vaccination Reminders</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center transition-all duration-300">
          <div className="max-w-sm mx-auto w-full">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              {isSignUp ? 'Create Account 🚀' : 'Welcome Back! 👋'}
            </h3>
            <p className="text-slate-500 mb-6 text-sm">
              {isSignUp ? 'Join the community of pet parents.' : 'Please enter your details to sign in.'}
            </p>

            {error && (
              <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aditi Sharma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-4"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    {isSignUp ? 'Creating Account...' : 'Signing In...'}
                  </>
                ) : (
                  isSignUp ? 'Create Account' : 'Sign In'
                )}
              </button>
            </form>
            
            <div className="text-center mt-6">
              <p className="text-xs text-slate-400 font-medium">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
                <button 
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                  }} 
                  className="ml-2 text-orange-600 font-bold hover:underline focus:outline-none"
                >
                  {isSignUp ? "Sign In" : "Create one"}
                </button>
              </p>
            </div>

            {!isSignUp && (
              <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100 text-center">
                <p className="text-[10px] text-blue-800 font-medium mb-1">Testing MVP?</p>
                <p className="text-[10px] text-blue-600">Use <span className="font-bold">demo@petbuddy.in</span> / <span className="font-bold">123</span></p>
              </div>
            )}
            
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-[10px] text-slate-300 font-semibold uppercase tracking-widest">Trusted by 10,000+ Pet Parents</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
