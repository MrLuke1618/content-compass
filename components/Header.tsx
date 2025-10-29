import React, { useRef, useEffect } from 'react';
import { OperatingMode } from '../App';

interface HeaderProps {
  onHelpClick: () => void;
  operatingMode: OperatingMode;
  onOperatingModeChange: (mode: OperatingMode) => void;
  onSelectApiKey: () => void;
  presets: string[];
  activePreset: string;
  onPresetChange: (preset: string) => void;
  onAddPreset: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onHelpClick, operatingMode, onOperatingModeChange, onSelectApiKey,
  presets, activePreset, onPresetChange, onAddPreset 
}) => {
  const selectRef = useRef<HTMLSelectElement>(null);
  const hiddenOptionRef = useRef<HTMLSpanElement>(null);

  // This effect dynamically adjusts the width of the select input based on the selected text.
  useEffect(() => {
    if (selectRef.current && hiddenOptionRef.current) {
      const selectedOption = selectRef.current.options[selectRef.current.selectedIndex];
      hiddenOptionRef.current.textContent = selectedOption ? selectedOption.text : '';
      
      const textWidth = hiddenOptionRef.current.offsetWidth;
      const finalWidth = textWidth + 40; // Add padding for UI elements like the dropdown arrow
      const minWidth = 140; // Ensure it doesn't get too small

      selectRef.current.style.width = `${Math.max(minWidth, finalWidth)}px`;
    }
  }, [activePreset, presets]);

  const getSubtitle = (preset: string) => {
    const lowerPreset = preset.toLowerCase();
    if (lowerPreset.includes('shopify')) {
      return 'AI-powered strategies to turn your Shopify products into sales.';
    }
    return `AI-powered strategies for your ${preset} needs.`;
  };

  return (
    <header className="text-white pt-8">
      {/* This hidden span is used to calculate the correct width for the select input */}
      <span ref={hiddenOptionRef} className="invisible absolute whitespace-nowrap -z-10 text-sm"></span>
      
      <div className="container mx-auto px-4 flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#BD8AFF] to-[#7A55E8] text-transparent bg-clip-text">
            Content Compass
          </h1>
          <p className="mt-2 text-lg text-text-secondary [text-wrap:balance]">
            {getSubtitle(activePreset)}
          </p>
        </div>

        {/* Preset Selector */}
        <div className="inline-flex items-center gap-1 bg-primary p-1 rounded-lg border border-border-color max-w-full">
            <label htmlFor="preset-selector" className="text-sm text-text-secondary pl-2 flex items-center gap-2 flex-shrink-0">
              <i className="fa-solid fa-shapes"></i>
              <span className="hidden sm:inline">Preset:</span>
            </label>
            <select
              ref={selectRef}
              id="preset-selector"
              value={activePreset}
              onChange={(e) => onPresetChange(e.target.value)}
              className="bg-primary/50 text-text-primary text-sm rounded-md p-1.5 border-0 focus:ring-2 focus:ring-secondary transition-all duration-200 ease-in-out"
            >
              {presets.map(preset => (
                <option key={preset} value={preset}>{preset}</option>
              ))}
            </select>
            <button 
              onClick={onAddPreset}
              className="px-2.5 py-1.5 text-text-secondary hover:text-secondary rounded-md transition-colors flex-shrink-0"
              aria-label="Add new preset"
            >
              <i className="fa-solid fa-plus"></i>
            </button>
        </div>

        {/* Operating Mode and Actions */}
        <div className="flex flex-wrap justify-center items-center bg-primary p-1 rounded-lg border border-border-color gap-1">
          <button onClick={() => onOperatingModeChange('customer')} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${operatingMode === 'customer' ? 'bg-secondary text-white' : 'text-text-secondary hover:text-text-primary'}`}><i className="fas fa-user w-4 text-center"></i><span className="hidden sm:inline">Customer</span></button>
          <button onClick={() => onOperatingModeChange('teaching')} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${operatingMode === 'teaching' ? 'bg-secondary text-white' : 'text-text-secondary hover:text-text-primary'}`}><i className="fas fa-graduation-cap w-4 text-center"></i><span className="hidden sm:inline">Teaching</span></button>
          <button onClick={() => onOperatingModeChange('intern')} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${operatingMode === 'intern' ? 'bg-secondary text-white' : 'text-text-secondary hover:text-text-primary'}`}><i className="fas fa-user-tie w-4 text-center"></i><span className="hidden sm:inline">Intern</span></button>
          <button onClick={() => onOperatingModeChange('ecosystem')} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${operatingMode === 'ecosystem' ? 'bg-secondary text-white' : 'text-text-secondary hover:text-text-primary'}`}><i className="fas fa-cubes w-4 text-center"></i><span className="hidden sm:inline">Ecosystem</span></button>
          <div className="w-px h-6 bg-border-color mx-1 hidden sm:block"></div>
          <button onClick={onSelectApiKey} className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-text-secondary hover:text-text-primary"><i className="fas fa-key w-4 text-center"></i><span className="hidden sm:inline">API Key</span></button>
          <button onClick={onHelpClick} className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-text-secondary hover:text-text-primary"><i className="fas fa-circle-question w-4 text-center"></i><span className="hidden sm:inline">Help</span></button>
        </div>
      </div>
    </header>
  );
};

export default Header;