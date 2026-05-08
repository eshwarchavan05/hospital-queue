'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

type Message = {
    id: string;
    sender: 'ai' | 'user';
    text: string;
    timestamp: string;
};

const SUGGESTED_PROMPTS = [
    "Which department should I visit for chest pain?",
    "I have fever and cough",
    "Bone pain issue",
    "Check wait time"
];

// Simple rule-based logic mapping keywords to suggestions
function getAiResponse(text: string): string {
    const lower = text.toLowerCase();

    if (lower.includes('chest pain') || lower.includes('heart') || lower.includes('breathing')) {
        return "Based on your symptoms (chest pain/breathing), you should immediately visit the **Cardiology** department. If this is severe, please proceed to the Emergency Room.";
    }
    if (lower.includes('fever') || lower.includes('cough') || lower.includes('cold') || lower.includes('headache')) {
        return "For fever, cough, or general illness, the **General** department is recommended. You can book a token at the queue management desk.";
    }
    if (lower.includes('bone') || lower.includes('fracture') || lower.includes('joint') || lower.includes('knee')) {
        return "For bone pain, fractures, or joint issues, please visit the **Orthopedics** department.";
    }
    if (lower.includes('wait time') || lower.includes('how long')) {
        return "The average wait time varies by department. Please check the 'Dashboard' or 'Queue' tab for real-time wait estimates.";
    }
    if (lower.includes('department') || lower.includes('find')) {
        return "We have General, Cardiology, Orthopedics, and ENT departments. Tell me your symptoms, and I can suggest the right one.";
    }
    if (lower.includes('emergency')) {
        return "If you are experiencing an emergency, please bypass the standard queue and go directly to the ER (Emergency Room) or inform the front desk immediately.";
    }

    return "I'm a simple hospital assistant. Could you provide a bit more context? Try mentioning your symptoms like 'fever', 'chest pain', or 'bone issues'.";
}

export default function AiAssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            sender: 'ai',
            text: "Hello! I am your hospital AI Assistant. How can I guide you today? (Try asking me about symptoms or departments)",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: 'user',
            text: text.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Simulate AI thinking and rule-based response
        setTimeout(() => {
            const responseText = getAiResponse(text);
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: responseText,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsTyping(false);
        }, 800);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Chat header */}
            <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-4 flex items-center gap-3 shrink-0">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <div>
                    <h2 className="font-bold text-slate-800">Hospital AI Assistant</h2>
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Online
                    </p>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 relative">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex max-w-[80%] ${msg.sender === 'user' ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}>
                        <div className={`flex flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'}`}>
                                {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400">{msg.timestamp}</span>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex max-w-[80%] mr-auto justify-start">
                        <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-100 shrink-0">
                <div className="flex gap-2 flex-wrap mb-3">
                    {SUGGESTED_PROMPTS.map(prompt => (
                        <button
                            key={prompt}
                            onClick={() => handleSend(prompt)}
                            className="text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors border border-indigo-100"
                        >
                            {prompt}
                        </button>
                    ))}
                </div>
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                    className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
                >
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm px-2 text-slate-700 placeholder-slate-400"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isTyping}
                        className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <svg className="w-5 h-5 -ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
}
