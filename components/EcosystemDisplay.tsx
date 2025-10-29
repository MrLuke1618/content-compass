import React, { useState } from 'react';

// A reusable card component for displaying app information
const AppCard = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="bg-primary p-6 rounded-lg border border-border-color shadow-lg h-full">
    <h3 className="text-2xl font-bold bg-gradient-to-r from-[#BD8AFF] to-[#7A55E8] text-transparent bg-clip-text mb-4 flex items-center gap-3">
      {title} <i className="fas fa-external-link-alt text-secondary text-base"></i>
    </h3>
    <div className="prose prose-invert max-w-none text-text-secondary space-y-4">
      {children}
    </div>
  </div>
);

// A component for rendering feature lists
const FeatureList = ({ items }: { items: string[] }) => (
  <ul className="list-disc pl-5 space-y-2">
    {items.map((item, index) => {
      const parts = item.split(/: (.+)/);
      return (
        <li key={index}>
          {parts.length > 1 ? (
            <>
              <strong className="text-text-primary">{parts[0]}:</strong> {parts[1]}
            </>
          ) : (
            item
          )}
        </li>
      );
    })}
  </ul>
);

// Data for the ecosystem apps, including titles, URLs, and content
const ecosystemApps = [
  {
    title: "Doc QA Assistant",
    url: "https://mrluke1618.github.io/ai-proofreader/",
    content: (
      <>
        <p><strong>Introducing the Doc QA Assistant: Your AI-Powered Documentation Partner</strong></p>
        <p>Elevate your technical documentation with a comprehensive toolkit designed to ensure your content is clear, professional, and error-free, powered by the Google Gemini API.</p>
        <h4 className="text-lg font-bold text-text-primary">Key Features:</h4>
        <h5 className="font-semibold text-text-primary">Advanced Proofreading</h5>
        <FeatureList items={["Comprehensive Analysis: Detects and corrects grammar, spelling, and phrasing issues.", "Intelligent Suggestions: Each correction comes with a clear explanation."]} />
        <h5 className="font-semibold text-text-primary">Flexible Content Sources</h5>
        <FeatureList items={["Supports direct text input, local file uploads (.md, .txt, .docx), Google Docs, and GitBook spaces."]} />
        <h5 className="font-semibold text-text-primary">Seamless Export Options</h5>
        <FeatureList items={["Export your polished document as Markdown, plain text, or PDF, and sync directly back to GitBook."]} />
      </>
    )
  },
  {
    title: "Shopify Growth Video Idea Generator",
    url: "https://mrluke1618.github.io/shopify-growth-video-idea-generator-v2/",
    content: (
      <>
        <p><strong>Introducing the Video Idea Generator: Your AI-Powered Content Strategist</strong></p>
        <p>Go from a simple keyword to a complete, production-ready video content package in minutes. This tool empowers Shopify merchants to create endless, viral-ready video content that drives traffic.</p>
        <h4 className="text-lg font-bold text-text-primary">Core Features:</h4>
        <h5 className="font-semibold text-text-primary">🚀 AI-Powered Idea Generation:</h5>
        <FeatureList items={["Enter any topic and instantly receive 5 unique, SEO-friendly video ideas with titles, hooks, and talking points."]} />
        <h5 className="font-semibold text-text-primary">💥 The Content Expansion Suite:</h5>
        <FeatureList items={["One-Click Scriptwriting: Generate a complete video script with professional templates.", "High-CTR Thumbnail Design: Get 3 distinct thumbnail concepts and generate a unique image for any concept.", "Instant Content Repurposing: Automatically transform your idea into a blog post outline and a TikTok/Shorts script."]} />
      </>
    )
  },
  {
    title: "Customer Insights AI",
    url: "https://mrluke1618.github.io/customer-review-summarizer/",
    content: (
      <>
        <p><strong>Customer Insights AI: Feature Overview</strong></p>
        <p>A sophisticated tool designed to transform raw customer feedback from reviews into clear, actionable intelligence, enabling teams to quickly grasp sentiment and make data-driven decisions.</p>
        <h4 className="text-lg font-bold text-text-primary">Core Capabilities:</h4>
        <h5 className="font-semibold text-text-primary">Multi-Source Data Ingestion:</h5>
        <FeatureList items={["Paste Text: Directly paste raw review data.", "File Upload: Supports bulk uploads of .csv, .txt, and .xlsx formats.", "Google Sheets Integration: Fetches data directly from a public URL."]} />
        <h5 className="font-semibold text-text-primary">Comprehensive AI Summary:</h5>
        <FeatureList items={["Generates Pros & Cons, Common Themes, Sentiment Analysis, and Actionable Insights with Root Cause Analysis."]} />
        <h5 className="font-semibold text-text-primary">Interactive Tools for Deeper Exploration:</h5>
        <FeatureList items={["AI-Powered Chat: Ask natural language questions about your data.", "Thematic Deep Dive: Click any theme for a focused analysis.", "AI Reply Drafter: Instantly generate professional, empathetic responses."]} />
      </>
    )
  }
];

const EcosystemDisplay: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? ecosystemApps.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === ecosystemApps.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="relative">
        {/* Carousel Viewport */}
        <div className="overflow-hidden rounded-lg">
          {/* Carousel Track */}
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {ecosystemApps.map((app, index) => (
              <div key={index} className="w-full flex-shrink-0 p-1">
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-secondary"
                  aria-label={`Learn more about ${app.title}`}
                >
                  <AppCard title={app.title}>
                    {app.content}
                  </AppCard>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={goToPrevious}
          className="absolute top-1/2 -left-4 md:-left-12 transform -translate-y-1/2 z-10 w-10 h-10 bg-primary/80 border border-border-color rounded-full text-text-secondary hover:text-text-primary hover:border-secondary transition-colors backdrop-blur-sm"
          aria-label="Previous App"
        >
          <i className="fas fa-chevron-left"></i>
        </button>
        <button
          onClick={goToNext}
          className="absolute top-1/2 -right-4 md:-right-12 transform -translate-y-1/2 z-10 w-10 h-10 bg-primary/80 border border-border-color rounded-full text-text-secondary hover:text-text-primary hover:border-secondary transition-colors backdrop-blur-sm"
          aria-label="Next App"
        >
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-6">
        <p className="text-text-secondary font-semibold tracking-wider">
          {currentIndex + 1} / {ecosystemApps.length}
        </p>
      </div>
    </div>
  );
};

export default EcosystemDisplay;