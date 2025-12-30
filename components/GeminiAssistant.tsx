
import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { VentureState } from '../types';
import { getGeminiInsights } from '../services/geminiService';
import { Sparkles, X, Send, Bot } from 'lucide-react';

interface GeminiAssistantProps {
  data: VentureState;
}

export interface GeminiAssistantHandle {
  ask: (prompt: string) => void;
}

const GeminiAssistant = forwardRef<GeminiAssistantHandle, GeminiAssistantProps>(({ data }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    ask: (prompt: string) => {
      setIsOpen(true);
      handleSend(prompt);
    }
  }));

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (customInput?: string) => {
    const userQuery = customInput || input;
    if (!userQuery.trim() || isLoading) return;

    if (!customInput) setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setIsLoading(true);

    const assistantResponse = await getGeminiInsights(data, userQuery);
    setMessages(prev => [...prev, { role: 'assistant', content: assistantResponse }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {isOpen ? (
        <div className="w-[360px] h-[540px] bg-white rounded-card shadow-2xl border border-neutral/30 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="p-6 border-b border-neutral/10 flex items-center justify-between bg-dark text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-widest leading-none mb-1">Venture Assistant</h4>
                <p className="text-[10px] font-medium text-primary uppercase">{data.venture.name}</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-neutral-light/40">
            {messages.length === 0 && (
              <div className="text-center py-16 opacity-30">
                <Bot size={40} className="mx-auto mb-4 text-dark" />
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark">Uw Strategisch Partner</p>
              </div>
            )}
            
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-card text-[14px] leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-br-none' 
                    : 'bg-white text-dark rounded-bl-none border border-neutral/20'
                }`}>
                  <div className="font-medium whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-neutral/20 p-4 rounded-card shadow-sm flex gap-1.5 items-center">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-6 bg-white border-t border-neutral/10">
            <div className="relative flex items-center gap-3">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Stel een strategische vraag..."
                className="flex-1 bg-neutral-light border border-neutral/30 rounded-card px-5 py-3.5 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-dark/30"
              />
              <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="w-12 h-12 bg-primary text-white rounded-card flex items-center justify-center hover:bg-primary-light transition-all disabled:opacity-30 shadow-lg shadow-primary/20 shrink-0"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-primary text-white rounded-card shadow-2xl flex items-center justify-center hover:scale-110 transition-all group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          <Sparkles size={28} className="relative z-10" />
          <div className="absolute top-0 right-0 w-4 h-4 bg-success rounded-full border-2 border-white translate-x-1/4 -translate-y-1/4"></div>
        </button>
      )}
    </div>
  );
});

export default GeminiAssistant;
