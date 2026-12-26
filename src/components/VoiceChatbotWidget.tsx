import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mic, MicOff, Send, Volume2, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  route?: { label: string; path: string };
}

export const VoiceChatbotWidget: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Namaste! I am BuildMitra AI & Voice Assistant. Ask me about 2D/3D site layouts, calculators, marketplace rates, real estate, education, or utilities.',
    },
  ]);

  const speak = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-IN';
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  const handleQuery = (queryText: string) => {
    const q = queryText.trim();
    if (!q) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: q };
    let reply = 'I can help you explore BuildMitra modules. Pick a module or ask about layouts, BOQ, materials, or Vastu.';
    let route: { label: string; path: string } | undefined;

    if (/3d|layout|vastu|plot|bmrda|drawing/i.test(q)) {
      reply = 'Opening our 2D & 3D Site Layout Studio where you can enter site boundaries once and generate 2D CAD, 3D models & BOQ.';
      route = { label: 'Open 2D & 3D Studio', path: '/3d-designs' };
    } else if (/market|cement|steel|paint|material|rate|vendor/i.test(q)) {
      reply = 'You can browse Admin L1-capped materials and services with HSN/GST details in our Marketplace.';
      route = { label: 'Open Marketplace', path: '/marketplace' };
    } else if (/calc|boq|cost|estimate|pdf/i.test(q)) {
      reply = 'Use our Calculators & BOQ Engine to estimate cement, steel, sand, and construction cost with IS 456 accuracy.';
      route = { label: 'Open Calculators', path: '/calculator' };
    } else if (/edu|course|learn|is 456|guide/i.test(q)) {
      reply = 'Visit our Education Hub for civil engineering, BMRDA layout norms, and BOQ training modules.';
      route = { label: 'Open Education Hub', path: '/education' };
    } else if (/util|convert|sqft|checklist|steel weight/i.test(q)) {
      reply = 'Opening Construction Utilities for Land Area Conversion, TMT Steel Weight, and Site Checklist.';
      route = { label: 'Open Utilities', path: '/utilities' };
    } else if (/real estate|auction|property/i.test(q)) {
      reply = 'Explore verified properties and live Reverse Auctions in our Real Estate Hub.';
      route = { label: 'Open Real Estate', path: '/reverse-auction' };
    }

    const botMsg: ChatMessage = { id: `b-${Date.now() + 1}`, sender: 'bot', text: reply, route };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    speak(reply);
  };

  const toggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      handleQuery('Tell me about 2D and 3D layout generator');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) handleQuery(transcript);
    };
    recognition.start();
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[60]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-13 h-13 px-3.5 py-3 rounded-full bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] text-white shadow-xl flex items-center gap-2 hover:scale-105 transition"
          aria-label="Open BuildMitra Voice Chatbot"
        >
          <Bot className="w-5 h-5" />
          <span className="text-xs font-extrabold hidden sm:inline">Voice AI</span>
        </button>
      ) : (
        <div className="w-[330px] sm:w-[360px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[72dvh]">
          <div className="px-4 py-3 bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-amber-300" />
              <div>
                <p className="text-xs font-extrabold">BuildMitra Voice Assistant</p>
                <p className="text-[10px] text-blue-100">2D/3D • BOQ • Marketplace • Vastu</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-full bg-white/15 hover:bg-white/25"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 overflow-y-auto flex-1 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
                {m.route && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(m.route!.path);
                    }}
                    className="mt-1 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-[11px] font-bold hover:bg-blue-100"
                  >
                    {m.route.label} →
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQuery(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={toggleVoice}
              className={`p-2 rounded-xl transition ${
                listening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Speak to BuildMitra AI"
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about 3D layouts, cement, BOQ..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
