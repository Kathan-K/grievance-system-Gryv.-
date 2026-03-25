import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { MessageSquare, X, Send, User, Bot, ChevronRight, HelpCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', content: 'Hi! I\'m GryvBot. How can I help you navigate the grievance process today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    const FAQ = [
        { q: "How do I submit a grievance?", a: "Go to the 'Submit' tab in your dashboard, fill in the title, category, and description. You can also attach up to 5 files as evidence!" },
        { q: "Who can see my grievance?", a: "Private grievances are only seen by you and administrators. Public grievances are visible to everyone in the Public Feed." },
        { q: "How long does resolution take?", a: "Administrators typically review and update status within 24-48 business hours." },
        { q: "Can I edit my grievance?", a: "Yes, you can edit your grievance from the detail page as long as it is in 'Pending' or 'Approved' status." }
    ];

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input.trim();
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setInput('');
        setLoading(true);

        // Simulate AI/Logic processing
        setTimeout(async () => {
            let botResponse = "I'm not sure about that. Try asking about submissions, privacy, or resolution times. Or type 'status [id]' to check a specific case.";

            // FAQ Logic
            const lowerMsg = userMessage.toLowerCase();
            const matchedFaq = FAQ.find(f => lowerMsg.includes(f.q.toLowerCase().split(' ')[0]) || lowerMsg.includes('how') || lowerMsg.includes('who'));

            if (lowerMsg.includes('submit')) botResponse = FAQ[0].a;
            else if (lowerMsg.includes('see') || lowerMsg.includes('privacy') || lowerMsg.includes('public')) botResponse = FAQ[1].a;
            else if (lowerMsg.includes('long') || lowerMsg.includes('time') || lowerMsg.includes('resolve')) botResponse = FAQ[2].a;
            else if (lowerMsg.includes('edit')) botResponse = FAQ[3].a;

            // Status Check Logic
            if (lowerMsg.startsWith('status ')) {
                const id = lowerMsg.replace('status ', '').trim();
                try {
                    const { data } = await api.get(`/grievances/${id}`);
                    botResponse = `Grievance #${id} ("${data.title}") is currently: ${data.status}.`;
                } catch (err) {
                    botResponse = "I couldn't find a grievance with that ID. Please check and try again.";
                }
            }

            setMessages(prev => [...prev, { role: 'bot', content: botResponse }]);
            setLoading(false);
        }, 600);
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="mb-6 w-[350px] sm:w-[400px] h-[500px] glass-morphism rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-white/10"
                    >
                        {/* Header */}
                        <div className="p-6 bg-gradient-to-r from-primary/20 to-blue-600/20 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                    <Bot size={22} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-white uppercase tracking-wider">GryvBot</h3>
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Online Assistant</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-4 rounded-2xl text-xs leading-relaxed font-medium ${m.role === 'user'
                                            ? 'bg-primary text-white ml-4 rounded-tr-none shadow-lg shadow-primary/10'
                                            : 'bg-white/5 text-slate-200 mr-4 rounded-tl-none border border-white/5'
                                        }`}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5">
                                        <Loader2 size={16} className="animate-spin text-primary" />
                                    </div>
                                </div>
                            )}

                            {messages.length === 1 && (
                                <div className="pt-4 space-y-2">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Quick Queries</p>
                                    <div className="flex flex-wrap gap-2">
                                        {["How to submit?", "Privacy", "Resolution time"].map(q => (
                                            <button
                                                key={q}
                                                onClick={() => {
                                                    setInput(q);
                                                    // Trigger send manually would be better but this works for demo
                                                }}
                                                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-[10px] font-bold text-slate-400 hover:text-white transition-all"
                                            >
                                                {q}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-6 bg-white/2 border-t border-white/5">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Type your query..."
                                    className="w-full bg-slate-900/50 border border-white/5 rounded-2xl pl-10 pr-12 py-3 text-xs font-medium focus:border-primary/50 outline-none transition-all"
                                />
                                <HelpCircle size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 bg-primary rounded-xl flex items-center justify-center text-white hover:scale-105 transition-transform"
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`h-16 w-16 rounded-[2rem] flex items-center justify-center shadow-2xl transition-all duration-500 ${isOpen ? 'bg-slate-800 text-white rotate-90' : 'bg-primary text-white'
                    }`}
            >
                {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                    </span>
                )}
            </motion.button>
        </div>
    );
};

export default Chatbot;
