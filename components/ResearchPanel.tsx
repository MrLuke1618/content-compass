import React, { useState, useRef, useEffect } from 'react';
import { explainText, generateAssistantReply } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

declare var marked: { parse: (markdown: string) => string };

interface ResearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type PanelTab = 'research' | 'assistant';

const systemInstruction = `You are a helpful and friendly AI assistant for the 'Content Compass' web application. Your purpose is to help users understand how to use the app. The app helps Shopify merchants generate marketing strategies.

Key Features:
- Operating Modes: 'Customer' (direct results), 'Teaching' (explains marketing terms), 'Intern' (mentorship-style guidance).
- Core Tools (The 6 numbered sections): 
  1. Sales Brief: The foundational plan.
  2. Buyer Persona: A profile of the ideal customer.
  3. Growth Campaign: A multi-channel marketing plan.
  4. Video Script: For platforms like TikTok/Reels.
  5. Email Sequence: Automated email campaigns.
  6. Brand Guide: Defines brand voice, tone, and messaging.
- Other functions: Auto-generating content, uploading scripts to extract info, exporting results to Markdown/PDF, and Pipeline A Dual Handoff to Step 2.

Your role is to answer user questions about these features clearly and concisely. Use markdown for formatting like headings, bold text, and lists.`;

const faqQuestions = [
  "What's the best workflow to follow in the app?",
  "What's the difference between the operating modes?",
  "Which operating mode is best for me?",
  "Does this app connect directly to my Shopify store?",
  "What is a 'Sales Brief' for?",
  "How can I create a better 'Buyer Persona'?",
  "What kind of video scripts can this app generate?",
  "What's the 'Brand Guide' and when should I use it?",
  "Explain the 'Auto Generate' feature.",
  "How do I use the 'Upload Script' feature?",
  "How are 'Presets' useful?",
  "How do I add my own custom preset?",
  "Can the AI help me with my marketing budget?",
  "What formats can I export my strategy in?",
  "Where can I find the export buttons?",
  "How does the 'Teaching' mode work?",
];

const ResearchPanel: React.FC<ResearchPanelProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<PanelTab>('research');
  const panelRef = useRef<HTMLDivElement>(null);

  const [researchQuery, setResearchQuery] = useState('');
  const [researchResult, setResearchResult] = useState<{ text: string; sources: any[] } | null>(null);
  const [isResearchLoading, setIsResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([
    {
      role: 'model',
      text: "Hello! I'm the Content Compass assistant. Ask anything about strategy workflows, KPI definitions, or Pipeline A handoffs.",
    },
  ]);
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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleExplain = async () => {
    if (!researchQuery.trim()) return;
    setIsResearchLoading(true);
    setResearchError(null);
    setResearchResult(null);
    try {
      const result = await explainText(researchQuery);
      setResearchResult(result);
    } catch (err) {
      console.error(err);
      setResearchError("Sorry, I couldn't fetch an explanation. Please try again.");
    } finally {
      setIsResearchLoading(false);
    }
  };

  const handleSendMessage = async (messageToSend?: string) => {
    const userMessage = messageToSend || chatInput.trim();
    if (!userMessage || isChatLoading) return;

    setChatHistory((prev) => [...prev, { role: 'user', text: userMessage }]);
    if (!messageToSend) {
      setChatInput('');
    }
    setIsChatLoading(true);

    try {
      const reply = await generateAssistantReply(userMessage, systemInstruction);
      setChatHistory((prev) => [...prev, { role: 'model', text: reply }]);
    } catch (err) {
      console.error(err);
      setChatHistory((prev) => [
        ...prev,
        { role: 'model', text: 'I encountered a brief issue answering that. Please try again.' },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        aria-modal="true"
        role="dialog"
        aria-label="Research and Assistant Drawer"
        className="fixed inset-0 z-50 flex items-end justify-center pt-16 md:items-center md:p-4 pointer-events-none"
      >
        <div
          className="pointer-events-auto bg-primary w-full max-w-2xl rounded-t-2xl md:rounded-2xl border border-border-color shadow-2xl flex flex-col max-h-[88vh] animate-fade-in-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="flex-shrink-0 p-4 border-b border-border-color flex justify-between items-center bg-surface-elevated/60 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-secondary/15 border border-secondary/40 flex items-center justify-center text-secondary">
                <i className="fa-solid fa-compass" />
              </span>
              <div>
                <h2 className="text-base font-bold text-text-primary">Intelligence & KPI Drawer</h2>
                <p className="text-xs text-text-secondary">Works in Demo Sandbox & Gemini Live BYOK</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-background/60 transition-colors"
              aria-label="Close panel"
            >
              <i className="fas fa-times text-lg" />
            </button>
          </header>

          <nav className="flex-shrink-0 flex border-b border-border-color bg-background/40">
            <button
              onClick={() => setActiveTab('research')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'research'
                  ? 'text-secondary border-b-2 border-secondary bg-primary/70'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fa-solid fa-magnifying-glass mr-2" /> Quick KPI Research
            </button>
            <button
              onClick={() => setActiveTab('assistant')}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'assistant'
                  ? 'text-accent-cyan border-b-2 border-accent-cyan bg-primary/70'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fa-solid fa-robot mr-2" /> Strategy Assistant
            </button>
          </nav>

          <main className="flex-grow overflow-y-auto p-4 md:p-6">
            {activeTab === 'research' && (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary">
                  Query any marketing term, KPI, or growth tactic (e.g., ROAS, AOV, CTR, LLMs.txt) for an instant strategic breakdown.
                </p>
                <textarea
                  value={researchQuery}
                  onChange={(e) => setResearchQuery(e.target.value)}
                  placeholder="e.g., What is Return on Ad Spend (ROAS)?"
                  rows={3}
                  className="w-full p-3 bg-background border border-border-color rounded-lg text-text-primary placeholder:text-slate-500 focus:ring-2 focus:ring-accent-cyan focus:border-transparent transition"
                />
                <button
                  onClick={handleExplain}
                  disabled={isResearchLoading || !researchQuery.trim()}
                  className="w-full bg-secondary text-[#090D16] font-bold py-2.5 px-6 rounded-lg shadow-md hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isResearchLoading ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin" /> Researching...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-book-open-reader" /> Explain Term
                    </>
                  )}
                </button>
                {researchError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/60 text-red-200 rounded-lg text-sm">
                    {researchError}
                  </div>
                )}
                {isResearchLoading && !researchResult && <LoadingSpinner />}
                {researchResult && (
                  <div className="p-4 rounded-xl bg-background border border-border-color text-text-secondary space-y-3">
                    <div className="text-sm leading-relaxed whitespace-pre-line text-text-primary">
                      {researchResult.text}
                    </div>
                    {researchResult.sources.length > 0 && (
                      <div className="pt-2 border-t border-border-color">
                        <h4 className="font-bold text-text-primary text-xs uppercase tracking-wider mb-1">Sources</h4>
                        <ul className="list-disc pl-5 text-xs space-y-1">
                          {researchResult.sources.map((source, i) => (
                            <li key={i}>
                              <a
                                href={source.web.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent-cyan hover:underline"
                              >
                                {source.web.title}
                              </a>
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
              <div className="h-full flex flex-col gap-3">
                <div ref={chatHistoryRef} className="flex-grow space-y-3 overflow-y-auto max-h-[340px] pr-1">
                  {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] p-3 rounded-xl text-sm ${
                          msg.role === 'user'
                            ? 'bg-secondary text-[#090D16] font-semibold rounded-br-sm'
                            : 'bg-background border border-border-color text-text-primary rounded-bl-sm'
                        }`}
                      >
                        {msg.role === 'user' ? (
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        ) : (
                          <div
                            className="prose prose-sm prose-invert max-w-none [&_p]:my-1.5 [&_ul]:my-1.5 [&_li]:my-0.5"
                            dangerouslySetInnerHTML={{
                              __html: typeof marked !== 'undefined' ? marked.parse(msg.text) : msg.text,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="p-3 rounded-xl bg-background border border-border-color">
                        <LoadingSpinner />
                      </div>
                    </div>
                  )}
                </div>

                {chatHistory.length === 1 && !isChatLoading && (
                  <div className="p-3 bg-background rounded-xl border border-border-color">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent-cyan mb-2 text-center">
                      Quick Questions
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {faqQuestions
                        .slice(faqPage * questionsPerPage, (faqPage + 1) * questionsPerPage)
                        .map((q) => (
                          <button
                            key={q}
                            onClick={() => handleSendMessage(q)}
                            className="w-full text-left text-xs p-2.5 bg-primary hover:bg-surface-elevated border border-border-color rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                            disabled={isChatLoading}
                          >
                            {q}
                          </button>
                        ))}
                    </div>
                    <div className="flex items-center justify-center gap-4 mt-2.5">
                      <button
                        onClick={() => setFaqPage((p) => Math.max(0, p - 1))}
                        disabled={faqPage === 0}
                        className="text-text-secondary disabled:opacity-30 hover:text-text-primary"
                        aria-label="Previous questions"
                      >
                        <i className="fas fa-arrow-left" />
                      </button>
                      <span className="text-xs text-text-secondary font-semibold">
                        {faqPage + 1} / {totalFaqPages}
                      </span>
                      <button
                        onClick={() => setFaqPage((p) => Math.min(totalFaqPages - 1, p + 1))}
                        disabled={faqPage === totalFaqPages - 1}
                        className="text-text-secondary disabled:opacity-30 hover:text-text-primary"
                        aria-label="Next questions"
                      >
                        <i className="fas fa-arrow-right" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Ask about workflows, KPIs, or handoff..."
                    className="flex-grow p-2.5 bg-background border border-border-color rounded-lg text-sm text-text-primary focus:ring-2 focus:ring-accent-cyan focus:border-transparent"
                    disabled={isChatLoading}
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="px-4 bg-accent-cyan text-[#090D16] font-bold rounded-lg hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                    aria-label="Send message"
                  >
                    <i className="fa-solid fa-paper-plane" />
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
