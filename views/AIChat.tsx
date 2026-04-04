
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../store';
import { Pet } from '../types';
import { getHealthAssistantResponse } from '../services/geminiService';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

const AIChat: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: "Hello! I'm your Pet Buddy AI. Select a pet, and I can help summarize their health history or answer questions about their medications.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadedPets = db.getPets();
    setPets(loadedPets);
    if (loadedPets.length > 0) setSelectedPet(loadedPets[0]);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || !selectedPet) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Fetch history for context
    const history = {
      vaccines: db.getVaccinations(selectedPet.id),
      meds: db.getMedications(selectedPet.id),
      records: db.getRecords(selectedPet.id),
    };

    const aiResponseText = await getHealthAssistantResponse(selectedPet, history, input);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: aiResponseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] md:h-[calc(100vh-120px)] max-h-[800px]">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Health Assistant ✨</h1>
        <p className="text-slate-500 font-medium mt-1">Ask anything about your pet's records.</p>
        
        {/* Pet Selector */}
        <div className="flex gap-3 mt-6 overflow-x-auto no-scrollbar pb-2">
          {pets.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedPet(p)}
              className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-full border transition-all duration-300 ${
                selectedPet?.id === p.id 
                  ? 'bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-900/20 transform scale-105' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <img src={p.avatar} className="w-6 h-6 rounded-full object-cover" />
              <span className="text-sm font-bold">{p.name}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col relative">
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white to-transparent pointer-events-none z-10" />
        
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar pb-20">
          {messages.map(m => (
            <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                m.sender === 'user' 
                  ? 'bg-orange-500 text-white rounded-tr-sm' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-sm'
              }`}>
                {m.text}
                <div className={`text-[10px] mt-2 font-medium opacity-60 text-right`}>
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-sm border border-slate-200">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-100 bg-white/80 backdrop-blur-md absolute bottom-0 left-0 right-0 z-20">
          <div className="flex gap-3 items-center bg-slate-50 p-2 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-500 transition-all shadow-inner">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about diet, vaccines, or symptoms..."
              className="flex-1 bg-transparent px-4 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none font-medium"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 bg-orange-500 text-white rounded-xl flex items-center justify-center disabled:opacity-50 transition-all hover:bg-orange-600 shadow-md hover:scale-105 active:scale-95"
            >
              <span className="text-lg">↑</span>
            </button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400 font-medium">
              AI provides info only, not medical advice. Consult a vet for emergencies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
