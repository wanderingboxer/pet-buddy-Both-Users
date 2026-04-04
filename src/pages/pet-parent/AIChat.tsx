import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { aiService } from '../../services/ai';
import { Pet, HealthRecord, Reminder, Appointment } from '../../types';
import { Sparkles, Send, ChevronDown, Bot, User as UserIcon } from 'lucide-react';
import { clsx } from 'clsx';

interface Message {
    id: string;
    role: 'user' | 'ai';
    text: string;
    ts: string;
}

const QUICK_ACTIONS = [
    'Explain my latest report',
    'Summarize last 6 months',
    'Is this normal?',
    'What vaccines are due?',
];

const SYSTEM_PROMPT = `You are Pet Buddy AI, a helpful pet health assistant for Indian pet parents. You are NOT a vet and cannot diagnose. You help users understand their pet's health records, remind them of upcoming care, and answer general pet care questions. Always be warm, clear, and India-aware (e.g., local breeds, monsoon health tips, Indian food safety for pets).`;

export const AIChat = () => {
    const { user } = useAuthStore();
    const [pets, setPets] = useState<Pet[]>([]);
    const [selectedPetId, setSelectedPetId] = useState('');
    const [records, setRecords] = useState<HealthRecord[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!user) return;
        api.getPetsByOwner(user.id).then(p => {
            setPets(p);
            if (p.length > 0) setSelectedPetId(p[0].id);
            setDataLoading(false);
        });
    }, [user]);

    useEffect(() => {
        if (!selectedPetId) return;
        api.getHealthRecords(selectedPetId).then(setRecords);
        // Reset chat when pet changes
        setMessages([{
            id: 'welcome',
            role: 'ai',
            text: `Hi! I'm Pet Buddy AI 🐾 I'm here to help you understand your pet's health. Ask me anything about their records, vaccines, or general care. Remember, I'm not a substitute for a real vet!`,
            ts: new Date().toISOString(),
        }]);
    }, [selectedPetId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const selectedPet = pets.find(p => p.id === selectedPetId);

    const sendMessage = async (text: string) => {
        if (!text.trim() || !selectedPet || loading) return;
        const userMsg: Message = { id: `msg_${Date.now()}`, role: 'user', text: text.trim(), ts: new Date().toISOString() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);
        try {
            const response = await aiService.chatWithPetContext(selectedPet, text, records);
            const aiMsg: Message = { id: `msg_${Date.now()}_ai`, role: 'ai', text: response, ts: new Date().toISOString() };
            setMessages(prev => [...prev, aiMsg]);
        } catch {
            const errMsg: Message = { id: `msg_${Date.now()}_err`, role: 'ai', text: 'Sorry, I had trouble connecting. Please try again.', ts: new Date().toISOString() };
            setMessages(prev => [...prev, errMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-130px)] md:h-[calc(100vh-64px)] max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-200 shrink-0">
                    <Sparkles size={20} className="text-white" />
                </div>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-slate-800">AI Health Assistant</h1>
                    <p className="text-xs text-slate-500">Powered by Pet Buddy AI · Not a vet substitute</p>
                </div>
                {/* Pet Selector */}
                {pets.length > 0 && (
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                        <span className="text-sm text-slate-500 hidden sm:block">Context:</span>
                        <select
                            value={selectedPetId}
                            onChange={e => setSelectedPetId(e.target.value)}
                            className="text-sm font-semibold text-slate-700 outline-none bg-transparent"
                        >
                            {pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                )}
            </div>

            {dataLoading ? (
                <div className="flex items-center justify-center flex-1">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500" />
                </div>
            ) : pets.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <span className="text-5xl mb-4">🐾</span>
                    <h3 className="font-bold text-slate-700 text-lg">Add a pet first</h3>
                    <p className="text-slate-500 text-sm mt-1">Add your pet in "My Pets" to start chatting with the AI about their health.</p>
                </div>
            ) : (
                <>
                    {/* Pet context badge */}
                    {selectedPet && (
                        <div className="flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-xl px-3 py-2 mb-3">
                            <img src={selectedPet.avatar} alt={selectedPet.name} className="w-6 h-6 rounded-md object-cover" />
                            <p className="text-xs text-purple-700 font-medium">
                                Chatting about <strong>{selectedPet.name}</strong> — {selectedPet.species}, {selectedPet.breed}, {selectedPet.age} yr
                                {selectedPet.knownAllergies.length > 0 && ` · Allergies: ${selectedPet.knownAllergies.join(', ')}`}
                                {records.length > 0 && ` · ${records.length} health record${records.length > 1 ? 's' : ''} in context`}
                            </p>
                        </div>
                    )}

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                        {messages.map(msg => (
                            <div key={msg.id} className={clsx("flex items-start gap-2.5", msg.role === 'user' && "flex-row-reverse")}>
                                <div className={clsx(
                                    "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                                    msg.role === 'ai' ? 'bg-gradient-to-br from-purple-500 to-pink-600' : 'bg-orange-500'
                                )}>
                                    {msg.role === 'ai' ? <Sparkles size={13} className="text-white" /> : <UserIcon size={13} className="text-white" />}
                                </div>
                                <div className={clsx(
                                    "max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
                                    msg.role === 'ai'
                                        ? 'bg-white border border-slate-100 shadow-sm text-slate-700 rounded-tl-none'
                                        : 'bg-orange-600 text-white rounded-tr-none'
                                )}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex items-start gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shrink-0">
                                    <Sparkles size={13} className="text-white" />
                                </div>
                                <div className="bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-none px-4 py-3">
                                    <div className="flex gap-1.5 items-center h-4">
                                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Quick actions */}
                    <div className="flex gap-2 flex-wrap mt-3 mb-2">
                        {QUICK_ACTIONS.map(qa => (
                            <button
                                key={qa}
                                onClick={() => sendMessage(qa)}
                                disabled={loading}
                                className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:border-purple-300 hover:text-purple-700 transition-colors disabled:opacity-50 font-medium"
                            >
                                {qa}
                            </button>
                        ))}
                    </div>

                    {/* Input bar */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-sm focus-within:border-purple-400 transition-colors">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
                            placeholder="Ask about vaccines, diet, symptoms..."
                            className="flex-1 text-sm outline-none text-slate-800 placeholder:text-slate-400 bg-transparent"
                        />
                        <button
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || loading}
                            className="w-8 h-8 flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl text-white disabled:opacity-40 transition-opacity"
                        >
                            <Send size={15} />
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};
