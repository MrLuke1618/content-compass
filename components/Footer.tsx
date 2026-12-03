import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="text-center text-text-primary font-bold py-8 px-4 text-sm">
      <div className="flex justify-center items-center gap-6 mb-4">
        <a href="https://www.youtube.com/@luke1618gamer" target="_blank" rel="noopener noreferrer" className="hover:text-secondary transition-colors">
          YouTube
        </a>
        <a href="https://www.tiktok.com/@hoangcao2704" target="_blank" rel="noopener noreferrer" className="hover:text-secondary transition-colors">
          TikTok
        </a>
        <a href="https://www.linkedin.com/in/hoangminhcao" target="_blank" rel="noopener noreferrer" className="hover:text-secondary transition-colors">
          LinkedIn
        </a>
      </div>
      <p>© {new Date().getFullYear() > 2025 ? `2025 - ${new Date().getFullYear()}` : '2025'} Developed by MrLuke1618. All rights reserved.</p>
    </footer>
  );
};

export default Footer;