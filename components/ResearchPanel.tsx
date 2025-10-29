
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { explainText } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

// Declare global variable for the marked library from the CDN
declare var marked: { parse: (markdown: string) => string };

// FIX: Removed redundant global type declaration for AIStudio, which is already defined in App.tsx. This resolves a TypeScript error about redeclaring a block-scoped variable.

interface ResearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type PanelTab = 'research' | 'assistant';

const systemInstruction = `You are a helpful and friendly AI assistant for the 'Content Compass' web application. Your purpose is to help users understand how to use the app. The app helps Shopify merchants generate marketing strategies.

Key Features:
- **Operating Modes:** 'Customer' (direct results), 'Teaching' (explains marketing terms), 'Intern' (mentorship-style guidance).
- **Core Tools (The 6 numbered sections):** 
  1. Sales Brief: The foundational plan.
  2. Buyer Persona: A profile of the ideal customer.
  3. Growth Campaign: A multi-channel marketing plan.
  4. Video Script: For platforms like TikTok/Reels.
  5. Email Sequence: Automated email campaigns.
  6. Brand Guide: Defines brand voice, tone, and messaging.
- **Other functions:** Auto-generating content, uploading scripts to extract info, exporting results to Markdown/PDF.

Your role is to answer user questions about these features clearly and concisely. Guide them on how to best use the app to achieve their marketing goals. Do not go off-topic. Use markdown for formatting like headings, bold text, and lists to improve readability.`;

const faqQuestions = [
  // Page 1: Getting Started
  "What's the best workflow to follow in the app?",
  "What's the difference between the operating modes?",
  "Which operating mode is best for me?",
  "Does this app connect directly to my Shopify store?",
  // Page 2: Core Tools
  "What is a 'Sales Brief' for?",
  "How can I create a better 'Buyer Persona'?",
  "What kind of video scripts can this app generate?",
  "What's the 'Brand Guide' and when should I use it?",
  // Page 3: Features Deep-Dive
  "Explain the 'Auto Generate' feature.",
  "How do I use the 'Upload Script' feature?",
  "How are 'Presets' useful?",
  "How do I add my own custom preset?",
  // Page 4: Campaign & Export
  "Can the AI help me with my marketing budget?",
  "What formats can I export my strategy in?",
  "Where can I find the export buttons?",
  "How does the 'Teaching' mode work?",
  // Page 5: Advanced & Help
  "What kind of feedback does 'Intern' mode give?",
  "What is the 'Quick Research' tool for?",
  "How is the 'App Assistant' different from 'Quick Research'?",
  "Do I have to fill out all six sections in order?",
];

const ResearchPanel: React.FC<ResearchPanelProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<PanelTab>('research');
  const panelRef = useRef<HTMLDivElement>(null);

  // Research State
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResult, setResearchResult] = useState<{ text: string; sources: any[] } | null>(null);
  const [isResearchLoading, setIsResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  // Assistant State
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string; }[]>(
     [{ role: 'model', text: "Hello! I'm the Content Compass assistant. How can I help you understand the app today?" }]
  );
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const [faqPage, setFaqPage] = useState(0);
  const questionsPerPage = 4;
  const totalFaqPages = Math.ceil(faqQuestions.length / questionsPerPage);


  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const ensureApiKey = async (): Promise<boolean> => {
    if (!window.aistudio) {
        // This case should ideally be handled with a more visible error message
        console.error("API Key selection module is not available.");
        return false;
    }
    try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await window.aistudio.openSelectKey();
        }
        return true;
    } catch (err) {
        console.error("Error during API key check:", err);
        return false;
    }
  };

  const handleExplain = async () => {
    if (!researchQuery.trim()) return;
    if (!(await ensureApiKey())) {
      setResearchError('Please select an API key to use the research feature.');
      return;
    };
    
    setIsResearchLoading(true);
    setResearchError(null);
    setResearchResult(null);
    try {
      const result = await explainText(researchQuery);
      setResearchResult(result);
    } catch (err: any) {
      if (err?.message?.includes('Requested entity was not found')) {
        setResearchError('Your API key seems invalid. Please select a different one from the header.');
      } else {
        setResearchError('Sorry, I couldn\'t fetch an explanation. Please try again.');
      }
      console.error(err);
    } finally {
      setIsResearchLoading(false);
    }
  };

  const handleSendMessage = async (messageToSend?: string) => {
    const userMessage = messageToSend || chatInput.trim();
    if (!userMessage || isChatLoading) return;

    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    if (!messageToSend) {
      setChatInput('');
    }
    setIsChatLoading(true);
    
    let currentChat = chat;
    if (!currentChat) {
        if (!(await ensureApiKey())) {
          setChatHistory(prev => [...prev, { role: 'model', text: "I can't start our chat until you select an API key. Please use the key icon in the main app header." }]);
          setIsChatLoading(false);
          return;
        };

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            currentChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction },
            });
            setChat(currentChat);
        } catch (err: any) {
             if (err?.message?.includes('Requested entity was not found')) {
                setChatHistory(prev => [...prev, { role: 'model', text: "I can't start our chat because your API key is invalid. Please click the key icon in the main app header to select a valid one." }]);
            } else {
                setChatHistory(prev => [...prev, { role: 'model', text: "I'm sorry, I couldn't initialize our chat session. Please try again." }]);
            }
            setIsChatLoading(false);
            return;
        }
    }

    try {
      const response = await currentChat.sendMessage({ message: userMessage });
      setChatHistory(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (err: any) {
      if (err?.message?.includes('Requested entity was not found')) {
        setChatHistory(prev => [...prev, { role: 'model', text: "It seems your API key is invalid. Please select a different one from the header to continue our chat." }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error. Please try asking again." }]);
      }
      console.error(err);
    } finally {
      setIsChatLoading(false);
    }
  };
  
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-30 transition-opacity duration-300 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>
      {/* Panel Container (for positioning and animation) */}
      <div
        ref={panelRef}
        aria-modal="true"
        role="dialog"
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-40 flex items-end justify-center pt-20 md:items-center md:p-4 ${isOpen ? '' : 'pointer-events-none'}`}
      >
        {/* The actual Panel */}
        <div
          className={`bg-primary w-full max-w-2xl rounded-t-2xl md:rounded-2xl shadow-2xl flex flex-col h-full max-h-full md:h-auto md:max-h-[90vh] transition-all duration-300 ease-in-out ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 md:translate-y-10'}`}
        >
          <header className="flex-shrink-0 p-4 border-b border-border-color flex justify-center items-center relative">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-compass text-secondary"></i>
              <h2 className="text-lg font-bold text-text-primary">Research & Help</h2>
            </div>
            <button onClick={onClose} className="absolute top-1/2 -translate-y-1/2 right-4 text-text-secondary hover:text-white" aria-label="Close panel">
              <i className="fas fa-times text-xl"></i>
            </button>
          </header>

          <nav className="flex-shrink-0 flex border-b border-border-color">
            <button
              onClick={() => setActiveTab('research')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'research' ? 'text-white border-b-2 border-secondary' : 'text-text-secondary hover:text-white'}`}
            >
              <i className="fa-solid fa-magnifying-glass mr-2"></i> Quick Research
            </button>
            <button
              onClick={() => setActiveTab('assistant')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'assistant' ? 'text-white border-b-2 border-secondary' : 'text-text-secondary hover:text-white'}`}
            >
              <i className="fa-solid fa-robot mr-2"></i> App Assistant
            </button>
          </nav>

          <main className="flex-grow overflow-y-auto p-4 md:p-6">
            {activeTab === 'research' && (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary">Ask about any marketing term, concept, or strategy to get a quick, AI-powered explanation with sources.</p>
                <textarea
                  value={researchQuery}
                  onChange={(e) => setResearchQuery(e.target.value)}
                  placeholder="e.g., What is Return on Ad Spend (ROAS)?"
                  rows={4}
                  className="w-full p-3 bg-[#0d0c1b] border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition"
                />
                <button
                  onClick={handleExplain}
                  disabled={isResearchLoading || !researchQuery.trim()}
                  className="w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-opacity-90 transition-all disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isResearchLoading ? <><i className="fa-solid fa-spinner fa-spin mr-2"></i> Researching...</> : <><i className="fa-solid fa-book-open-reader mr-2"></i> Explain</>}
                </button>
                {researchError && <div className="p-3 bg-red-900/50 border border-red-500 text-red-300 rounded-lg text-sm">{researchError}</div>}
                {isResearchLoading && !researchResult && <LoadingSpinner />}
                {researchResult && (
                  <div className="prose prose-invert max-w-none text-text-secondary mt-4 space-y-3">
                    <p>{researchResult.text.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</p>
                    {researchResult.sources.length > 0 && (
                      <div>
                        <h4 className="font-bold text-text-primary text-sm">Sources:</h4>
                        <ul className="list-disc pl-5 text-xs">
                          {researchResult.sources.map((source, i) => (
                            <li key={i}>
                              <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-secondary/80 hover:underline">{source.web.title}</a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {activeTab === 'assistant' && (
              <div className="h-full flex flex-col">
                <div ref={chatHistoryRef} className="flex-grow space-y-4 overflow-y-auto pr-2">
                  {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl ${msg.role === 'user' ? 'bg-secondary text-white rounded-br-lg' : 'bg-[#0d0c1b] text-text-primary rounded-bl-lg'}`}>
                        {msg.role === 'user' ? (
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        ) : (
                          <div
                            className="prose prose-sm prose-invert max-w-none [&_p]:my-2 [&_ul]:my-2 [&_li]:my-1"
                            dangerouslySetInnerHTML={{ __html: marked.parse(msg.text) }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                       <div className="max-w-xs p-3 rounded-2xl bg-[#0d0c1b] text-text-primary rounded-bl-lg">
                         <LoadingSpinner />
                       </div>
                    </div>
                  )}
                </div>
                {/* FAQ Section */}
                {chatHistory.length === 1 && !isChatLoading && (
                  <div className="flex-shrink-0 pt-4">
                    <div className="p-3 bg-[#0d0c1b] rounded-lg border border-border-color">
                      <h4 className="text-sm font-bold text-text-primary mb-3 text-center">Quick Questions</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {faqQuestions.slice(faqPage * questionsPerPage, (faqPage + 1) * questionsPerPage).map((q) => (
                          <button
                            key={q}
                            onClick={() => handleSendMessage(q)}
                            className="w-full text-left text-sm p-3 bg-primary/50 hover:bg-primary rounded-md text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50 h-full"
                            disabled={isChatLoading}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center justify-center gap-4 mt-3">
                        <button
                          onClick={() => setFaqPage(p => Math.max(0, p - 1))}
                          disabled={faqPage === 0}
                          className="text-text-secondary disabled:opacity-30 hover:text-white"
                          aria-label="Previous questions"
                        >
                          <i className="fas fa-arrow-left"></i>
                        </button>
                        <span className="text-xs text-text-secondary font-semibold">{faqPage + 1} / {totalFaqPages}</span>
                        <button
                          onClick={() => setFaqPage(p => Math.min(totalFaqPages - 1, p + 1))}
                          disabled={faqPage === totalFaqPages - 1}
                          className="text-text-secondary disabled:opacity-30 hover:text-white"
                          aria-label="Next questions"
                        >
                          <i className="fas fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex-shrink-0 mt-4 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                    placeholder="Ask about the app..."
                    className="flex-grow p-3 bg-[#0d0c1b] border border-border-color rounded-lg text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition"
                    disabled={isChatLoading}
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="w-12 h-12 bg-secondary text-white font-bold rounded-lg shadow-md hover:bg-opacity-90 transition-all disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                    aria-label="Send message"
                  >
                    <i className="fa-solid fa-paper-plane"></i>
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default ResearchPanel;