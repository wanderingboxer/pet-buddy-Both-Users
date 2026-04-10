import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, Send, ArrowLeft, Search, Stethoscope } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../components/Toast';
import apiClient from '../../services/apiClient';
import { Message, Conversation } from '../../types';
import { clsx } from 'clsx';

interface ConversationWithMeta extends Conversation {
    ownerName?: string;
    petName?: string;
    lastMessage?: Message;
}

export const ClinicMessages = () => {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [conversations, setConversations] = useState<ConversationWithMeta[]>([]);
    const [activeConv, setActiveConv] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [search, setSearch] = useState('');
    const [showList, setShowList] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const loadConversations = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const res = await apiClient.get('/messages/conversations');
            setConversations(res.data.conversations || []);
        } catch {
            showToast('Failed to load conversations', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => { loadConversations(); }, [loadConversations]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const openConversation = async (convId: string) => {
        setActiveConv(convId);
        setShowList(false);
        try {
            const res = await apiClient.get(`/messages/conversations/${convId}/messages`);
            setMessages(res.data.messages || []);
        } catch {
            showToast('Failed to load messages', 'error');
        }
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim() || !activeConv || !user) return;
        setIsSending(true);
        try {
            const conv = conversations.find(c => c.id === activeConv);
            const res = await apiClient.post(`/messages/conversations/${activeConv}/messages`, {
                text: text.trim(),
                receiverId: conv?.petOwnerId,
            });
            setMessages(prev => [...prev, res.data.message]);
            setText('');
        } catch {
            showToast('Failed to send message', 'error');
        } finally {
            setIsSending(false);
        }
    };

    const filteredConvs = conversations.filter(c =>
        (c.ownerName || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.petName || '').toLowerCase().includes(search.toLowerCase())
    );

    const activeConvData = conversations.find(c => c.id === activeConv);

    return (
        <div className="h-[calc(100vh-120px)] md:h-[calc(100vh-64px)] flex flex-col -m-4 md:-m-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex h-full">
                {/* Sidebar */}
                <div className={clsx(
                    'flex flex-col border-r border-slate-100 w-full md:w-80 shrink-0',
                    !showList && 'hidden md:flex'
                )}>
                    <div className="p-4 border-b border-slate-100">
                        <h2 className="font-bold text-slate-800 text-lg mb-3">Messages</h2>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="w-6 h-6 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                            </div>
                        ) : filteredConvs.length === 0 ? (
                            <div className="text-center py-12 px-4">
                                <MessageCircle className="mx-auto mb-2 text-slate-300" size={32} />
                                <p className="text-slate-400 text-sm">No conversations yet</p>
                                <p className="text-slate-400 text-xs mt-1">Pet parents can message you from the Vet Directory</p>
                            </div>
                        ) : filteredConvs.map(conv => (
                            <button
                                key={conv.id}
                                onClick={() => openConversation(conv.id)}
                                className={clsx(
                                    'w-full flex items-center gap-3 p-4 text-left hover:bg-slate-50 transition-colors border-b border-slate-50',
                                    activeConv === conv.id && 'bg-emerald-50 border-l-2 border-l-emerald-500'
                                )}
                            >
                                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                                    <Stethoscope size={18} className="text-emerald-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-800 text-sm truncate">{conv.ownerName || 'Pet Parent'}</p>
                                    <p className="text-xs text-slate-400 truncate">{conv.petName || 'Pet'}</p>
                                </div>
                                {(conv._count?.messages || 0) > 0 && (
                                    <span className="text-xs bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold">{conv._count!.messages}</span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat Area */}
                <div className={clsx('flex-1 flex flex-col', showList && !activeConv && 'hidden md:flex')}>
                    {!activeConv ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                                <MessageCircle size={28} className="text-emerald-600" />
                            </div>
                            <h3 className="font-semibold text-slate-700 text-lg">Clinic Messages</h3>
                            <p className="text-slate-400 text-sm mt-2 max-w-xs">Select a conversation to view and reply to messages from pet parents.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                                <button onClick={() => { setShowList(true); setActiveConv(null); }} className="md:hidden w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                                    <ArrowLeft size={16} />
                                </button>
                                <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                                    <Stethoscope size={16} className="text-emerald-600" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800 text-sm">{activeConvData?.ownerName || 'Pet Parent'}</p>
                                    <p className="text-xs text-slate-400">{activeConvData?.petName || 'Pet'}</p>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {messages.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-sm">No messages yet. Send a reply to start the conversation.</div>
                                ) : messages.map(msg => {
                                    const isMine = msg.senderId === user?.id;
                                    return (
                                        <div key={msg.id} className={clsx('flex', isMine ? 'justify-end' : 'justify-start')}>
                                            {!isMine && (
                                                <img
                                                    src={msg.sender?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderId}`}
                                                    className="w-7 h-7 rounded-full mr-2 self-end shrink-0"
                                                    alt=""
                                                />
                                            )}
                                            <div className={clsx(
                                                'max-w-[75%] px-4 py-2.5 rounded-2xl text-sm',
                                                isMine
                                                    ? 'bg-emerald-600 text-white rounded-br-sm'
                                                    : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                                            )}>
                                                <p>{msg.text}</p>
                                                <p className={clsx('text-[10px] mt-1', isMine ? 'text-white/60 text-right' : 'text-slate-400')}>
                                                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 flex gap-3">
                                <input
                                    value={text}
                                    onChange={e => setText(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-emerald-500"
                                    disabled={isSending}
                                />
                                <button
                                    type="submit"
                                    disabled={isSending || !text.trim()}
                                    className="w-10 h-10 bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center justify-center text-white shadow-sm disabled:opacity-50 transition-colors"
                                >
                                    <Send size={16} />
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
