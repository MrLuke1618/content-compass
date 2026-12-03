import React from 'react';
import { OperatingMode } from '../App';

interface HeaderProps {
  onHelpClick: () => void;
  operatingMode: OperatingMode;
  onOperatingModeChange: (mode: OperatingMode) => void;
  onOpenResearch: () => void;
  presets: string[];
  activePreset: string;
  onPresetChange: (preset: string) => void;
  onAddPreset: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onHelpClick,
  operatingMode,
  onOperatingModeChange,
  onOpenResearch,
  presets,
  activePreset,
  onPresetChange,
  onAddPreset,
}) => {
  return (
    <header className="w-full border-b border-border-color bg-primary/70 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Brand & Tactical Subtitle */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-secondary/50 flex items-center justify-center flex-shrink-0">
              <i className="fa-solid fa-compass text-secondary text-lg" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-text-primary">
                  Content Compass
                </h1>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/40">
                  Strategy Command
                </span>
              </div>
              <p className="text-xs md:text-sm text-text-secondary truncate">
                Pipeline A Step 1 · Brief, Persona, Campaign & Brand Intelligence for {activePreset}
              </p>
            </div>
          </div>
        </div>

        {/* Preset Pills + Operating Modes + Drawer Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Preset Pills */}
          <div className="flex flex-wrap items-center gap-1 bg-background/80 p-1 rounded-lg border border-border-color">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onPresetChange(preset)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  activePreset === preset
                    ? 'bg-secondary text-[#090D16] font-bold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                }`}
              >
                {preset}
              </button>
            ))}
            <button
              type="button"
              onClick={onAddPreset}
              className="px-2 py-1 text-xs text-accent-cyan hover:bg-surface-elevated rounded-md transition-colors"
              aria-label="Add new preset"
              title="Add custom preset"
            >
              <i className="fa-solid fa-plus" />
            </button>
          </div>

          {/* Operating Modes */}
          <div className="flex flex-wrap items-center bg-background/80 p-1 rounded-lg border border-border-color gap-1">
            <button
              type="button"
              onClick={() => onOperatingModeChange('customer')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                operatingMode === 'customer'
                  ? 'bg-accent-cyan text-[#090D16] font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fas fa-user" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => onOperatingModeChange('teaching')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                operatingMode === 'teaching'
                  ? 'bg-accent-cyan text-[#090D16] font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fas fa-graduation-cap" />
              <span>Teaching</span>
            </button>
            <button
              type="button"
              onClick={() => onOperatingModeChange('intern')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                operatingMode === 'intern'
                  ? 'bg-accent-cyan text-[#090D16] font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fas fa-user-tie" />
              <span>Intern</span>
            </button>
            <button
              type="button"
              onClick={() => onOperatingModeChange('ecosystem')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                operatingMode === 'ecosystem'
                  ? 'bg-accent-cyan text-[#090D16] font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <i className="fas fa-cubes" />
              <span>Ecosystem</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenResearch}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-elevated border border-border-color text-accent-cyan hover:border-accent-cyan transition-colors"
          >
            <i className="fa-solid fa-magnifying-glass-chart" />
            <span>KPI Drawer</span>
          </button>

          <button
            type="button"
            onClick={onHelpClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-elevated border border-border-color text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Open help guide"
          >
            <i className="fas fa-circle-question" />
            <span>Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
