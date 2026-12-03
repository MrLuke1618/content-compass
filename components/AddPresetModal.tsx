
import React, { useState } from 'react';

interface AddPresetModalProps {
  onClose: () => void;
  onSave: (name: string) => void;
  existingPresets: string[];
}

const AddPresetModal: React.FC<AddPresetModalProps> = ({ onClose, onSave, existingPresets }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Preset name cannot be empty.');
      return;
    }
    if (existingPresets.map(p => p.toLowerCase()).includes(trimmedName.toLowerCase())) {
      setError('A preset with this name already exists.');
      return;
    }
    onSave(trimmedName);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-primary w-full max-w-md rounded-lg border border-border-color shadow-2xl p-6 text-text-primary animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Add New Preset</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-white" aria-label="Close modal">
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <p className="text-sm text-text-secondary mb-4">
          Create a new preset to tailor strategies for a specific industry or goal (e.g., B2B SaaS, Real Estate, etc.).
        </p>

        <div>
          <label htmlFor="preset-name-input" className="block text-sm font-bold text-text-secondary mb-2">
            Preset Name
          </label>
          <input
            id="preset-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
            placeholder="e.g., B2B SaaS"
            autoFocus
            className="w-full p-3 bg-background border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition"
          />
          {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
        </div>
        
        <div className="mt-6 flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-4 py-2 rounded-lg transition-colors bg-primary/80 border border-border-color text-text-secondary hover:text-text-primary"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            className="bg-secondary text-[#090D16] font-bold py-2 px-5 rounded-lg hover:brightness-110 transition-colors"
          >
            Save Preset
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default AddPresetModal;
