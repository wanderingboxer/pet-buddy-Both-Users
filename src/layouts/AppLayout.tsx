import React from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
    LayoutDashboard, PawPrint, FileText, Users, Heart,
    Menu, X, LogOut, Bell, Sparkles, Stethoscope, ChevronRight,
    ShieldCheck, Pill, MessageCircle
} from 'lucide-react';
import { clsx } from 'clsx';

const navItems = [
    { name: 'Dashboard', path: '/app', icon: LayoutDashboard, end: true },
    { name: 'My Pets', path: '/app/pets', icon: PawPrint, end: false },
    { name: 'Reminders', path: '/app/reminders', icon: Bell, end: false },
    { name: 'Health Vault', path: '/app/health', icon: FileText, end: false },
    { name: 'Vaccinations', path: '/app/vaccinations', icon: ShieldCheck, end: false },
    { name: 'Medications', path: '/app/medications', icon: Pill, end: false },
    { name: 'Messages', path: '/app/messages', icon: MessageCircle, end: false },
    { name: 'AI Chat', path: '/app/ai-chat', icon: Sparkles, end: false },
    { name: 'Community', path: '/app/community', icon: Users, end: false },
    { name: 'Adoption', path: '/app/adoption', icon: Heart, end: false },
    { name: 'Find a Vet', path: '/app/vets', icon: Stethoscope, end: false },
];

// Bottom nav for mobile (5 most important)
const mobileNavItems = [
    { name: 'Home', path: '/app', icon: LayoutDashboard, end: true },
    { name: 'Pets', path: '/app/pets', icon: PawPrint, end: false },
    { name: 'Reminders', path: '/app/reminders', icon: Bell, end: false },
    { name: 'Messages', path: '/app/messages', icon: MessageCircle, end: false },
    { name: 'AI Chat', path: '/app/ai-chat', icon: Sparkles, end: false },
];

export const AppLayout = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            {/* Mobile Header */}
            <div className="md:hidden bg-white px-4 py-3 shadow-sm flex items-center justify-between sticky top-0 z-50 border-b border-slate-100">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow">
                        PB
                    </div>
                    <span className="font-bold text-slate-800">Pet Buddy</span>
                </div>
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                >
                    {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
            </div>

            {/* Desktop Sidebar */}
            <aside className={clsx(
                "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0",
                isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="h-full flex flex-col overflow-y-auto">
                    {/* Logo */}
                    <div className="p-6 hidden md:flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-orange-200">
                            PB
                        </div>
                        <div>
                            <h1 className="font-bold text-xl text-slate-800 tracking-tight">Pet Buddy</h1>
                            <p className="text-xs text-slate-500 font-medium">For Pet Parents</p>
                        </div>
                    </div>

                    {/* User card — clickable to profile */}
                    <div className="px-4 pt-4 md:pt-0">
                        <Link
                            to="/app/profile"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4 hover:bg-orange-50 hover:border-orange-100 transition-colors group"
                        >
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                            <div className="overflow-hidden flex-1">
                                <p className="font-semibold text-sm text-slate-800 truncate">{user.name}</p>
                                <p className="text-xs text-slate-500 truncate">{user.city}</p>
                            </div>
                            <ChevronRight size={14} className="text-slate-400 group-hover:text-orange-500 transition-colors shrink-0" />
                        </Link>

                        <nav className="space-y-0.5">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={({ isActive }) => clsx(
                                        "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-150 font-medium text-sm",
                                        isActive
                                            ? "bg-orange-50 text-orange-600 shadow-sm ring-1 ring-orange-100"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    )}
                                >
                                    <item.icon size={18} />
                                    {item.name}
                                    {item.name === 'AI Chat' && (
                                        <span className="ml-auto text-[10px] bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full font-bold">AI</span>
                                    )}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="mt-auto p-4 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 w-full transition-colors text-sm font-medium"
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content — extra bottom padding on mobile for sticky nav */}
            <main className="flex-1 overflow-y-auto h-[calc(100vh-56px)] md:h-screen p-4 md:p-8 pb-20 md:pb-8">
                <div className="max-w-5xl mx-auto">
                    <Outlet />
                </div>
            </main>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-30 md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Bottom Sticky Nav */}
            <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 flex items-center justify-around px-2 py-2 safe-area-pb">
                {mobileNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) => clsx(
                            "flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors min-w-[52px]",
                            isActive ? "text-orange-600" : "text-slate-400"
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={20} fill={isActive ? 'currentColor' : 'none'} strokeWidth={isActive ? 2 : 1.5} />
                                <span className="text-[10px] font-medium">{item.name}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
};
