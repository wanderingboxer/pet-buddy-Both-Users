
import React, { useState, useEffect } from 'react';
import { db } from '../store';

interface ProfileProps {
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ onLogout }) => {
  const [user, setUser] = useState(db.getUser());
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');

  // Synchronize edit state with user data
  useEffect(() => {
    setEditName(user?.name || '');
  }, [user]);

  const handleSave = () => {
    if (!editName.trim()) return;
    
    const updatedUser = { ...user, name: editName };
    db.updateUser(updatedUser);
    setUser(updatedUser);
    setIsEditing(false);
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <header className="text-center pt-4">
        <div className="relative inline-block group cursor-pointer" onClick={() => setIsEditing(true)}>
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-orange-400 to-rose-500 flex items-center justify-center text-4xl text-white shadow-xl mx-auto mb-4 border-4 border-white">
            {user?.name?.[0] || 'J'}
          </div>
          <button className="absolute bottom-2 right-0 bg-slate-900 p-2 rounded-full shadow-lg text-xs border-2 border-white text-white hover:scale-110 transition-transform">
            ✏️
          </button>
        </div>
        
        {isEditing ? (
          <div className="flex flex-col items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
            <input 
              type="text" 
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="text-2xl font-extrabold text-slate-900 text-center bg-slate-100 border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 w-full max-w-xs transition-all"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div onClick={() => setIsEditing(true)} className="group cursor-pointer">
            <h1 className="text-2xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
              {user?.name || 'John Doe'}
              <span className="opacity-0 group-hover:opacity-30 text-sm transition-opacity">✎</span>
            </h1>
            <p className="text-slate-500 text-sm font-medium mt-1">Mumbai, Maharashtra • Member since 2023</p>
          </div>
        )}
      </header>

      <div className="space-y-4">
        {[
          { icon: '👤', label: 'Account Details', desc: 'Email, Phone, Password' },
          { icon: '🔔', label: 'Notification Settings', desc: 'Reminder alerts, Email digests' },
          { icon: '💳', label: 'Payment Methods', desc: 'Saved cards, UPI' },
          { icon: '🏥', label: 'My Vet Network', desc: 'Preferred clinics and doctors' },
          { icon: '📄', label: 'Terms & Privacy', desc: 'Our data handling policies' },
        ].map(item => (
          <button key={item.label} className="w-full bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 hover:bg-slate-50 hover:shadow-md transition-all duration-300 group text-left">
            <span className="text-2xl bg-slate-50 w-12 h-12 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">{item.icon}</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-slate-800 group-hover:text-orange-600 transition-colors">{item.label}</p>
              <p className="text-xs text-slate-400 font-medium mt-0.5">{item.desc}</p>
            </div>
            <span className="text-slate-300 group-hover:translate-x-1 transition-transform">→</span>
          </button>
        ))}
      </div>

      <button 
        onClick={onLogout}
        className="w-full py-4 text-rose-500 font-bold text-sm bg-rose-50 rounded-2xl hover:bg-rose-100 transition-colors"
      >
        Logout Account
      </button>
      
      <div className="text-center text-slate-300 text-[10px] pb-10 font-medium tracking-wide">
        Pet Buddy v1.0.2 • Built with ❤️ in India
      </div>
    </div>
  );
};

export default Profile;
