import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LayoutDashboard, Users, Calendar, Bell, Settings, LogOut, FileText, Menu, X, Stethoscope, Package, CreditCard, MessageCircle } from 'lucide-react';
import { clsx } from 'clsx';

export const ClinicLayout = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/clinic', icon: LayoutDashboard },
        { name: 'Patients', path: '/clinic/patients', icon: Users },
        { name: 'Appointments', path: '/clinic/appointments', icon: Calendar },
        { name: 'Consultations', path: '/clinic/consultations', icon: Stethoscope },
        { name: 'Inventory', path: '/clinic/inventory', icon: Package },
        { name: 'Payments', path: '/clinic/payments', icon: CreditCard },
        { name: 'Messages', path: '/clinic/messages', icon: MessageCircle },
        { name: 'Recall & Reminders', path: '/clinic/reminders', icon: Bell },
        { name: 'Reports', path: '/clinic/reports', icon: FileText },
        { name: 'Settings', path: '/clinic/settings', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            {/* Mobile Header */}
            <div className="md:hidden bg-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">
                        PB
                    </div>
                    <span className="font-bold text-slate-800">Pet Buddy <span className="text-emerald-600">Pro</span></span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    {isMobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Sidebar Navigation */}
            <aside className={clsx(
                "fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0",
                isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="h-full flex flex-col">
                    <div className="p-6 hidden md:flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-900/50">
                            PB
                        </div>
                        <div>
                            <h1 className="font-bold text-xl tracking-tight">Pet Buddy</h1>
                            <p className="text-xs text-emerald-400 font-medium uppercase tracking-wider">Clinic Pro</p>
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl mb-6 border border-slate-700">
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-slate-600" />
                            <div className="overflow-hidden">
                                <p className="font-semibold text-sm text-slate-200 truncate">{user.name}</p>
                                <p className="text-xs text-slate-400 truncate capitalize">{user.role.replace('_', ' ')}</p>
                            </div>
                        </div>

                        <nav className="space-y-1">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === '/clinic'}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={({ isActive }) => clsx(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium",
                                        isActive
                                            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
                                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    )}
                                >
                                    <item.icon size={20} />
                                    {item.name}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="mt-auto p-4 border-t border-slate-800">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-900/20 hover:text-red-400 w-full transition-colors"
                        >
                            <LogOut size={20} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] md:h-screen p-4 md:p-8 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}
        </div>
    );
};
