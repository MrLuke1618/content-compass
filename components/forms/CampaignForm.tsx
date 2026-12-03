
import React, { useState, useRef, useEffect } from 'react';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import { OperatingMode } from '../../App';
import { getKpiDefinition } from '../../services/geminiService';

// New sub-component for KPI items with tooltips
const KpiCheckbox: React.FC<{
  kpi: string;
  definition: string;
  isLoading: boolean;
  isCustom: boolean;
  isMarketingTerm: boolean;
  onFetchDefinition: (kpi: string) => void;
  isChecked: boolean;
  onChange: () => void;
  disabled: boolean;
}> = ({ kpi, definition, isLoading, isCustom, isMarketingTerm, onFetchDefinition, isChecked, onChange, disabled }) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleIconClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevents the label from toggling the checkbox
    e.stopPropagation();
    // Fetch definition on click if needed (for touch devices)
    if (isCustom) {
      onFetchDefinition(kpi);
    }
    setIsTooltipVisible(prev => !prev);
  };

  // Close the tooltip if the user clicks outside of it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsTooltipVisible(false);
      }
    };
    if (isTooltipVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTooltipVisible]);


  const tooltipContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-2">
          <i className="fas fa-spinner fa-spin mr-2"></i>
          <span>Defining...</span>
        </div>
      );
    }

    const titleClass = isMarketingTerm ? 'text-text-primary' : 'text-yellow-400';

    return (
      <>
        <strong className={`block mb-1 ${titleClass}`}>
          {kpi}
          {!isMarketingTerm && <span className="font-normal"> (Not a standard marketing term)</span>}
        </strong>
        {definition}
      </>
    );
  };
  
  return (
    <div className="relative group" ref={wrapperRef}>
      <label className={`flex items-center gap-2 p-3 rounded-md border transition-colors cursor-pointer h-full ${isChecked ? 'bg-secondary/20 border-secondary' : 'bg-background border-border-color'}`}>
        <input
          type="checkbox"
          checked={isChecked}
          onChange={onChange}
          disabled={disabled}
          className="form-checkbox h-4 w-4 rounded bg-primary text-secondary focus:ring-secondary"
        />
        <span className="text-text-primary text-sm flex-grow">{kpi}</span>
        <button
            type="button"
            onClick={handleIconClick}
            className="ml-1 text-text-secondary/50 hover:text-secondary/80 focus:outline-none"
            aria-label={`More info about ${kpi}`}
            disabled={disabled}
        >
            <i className="fa-solid fa-info-circle"></i>
        </button>
      </label>
      <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 bg-primary border border-border-color text-text-primary text-xs rounded-lg shadow-lg transition-opacity z-10 ${isTooltipVisible ? 'opacity-100' : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'}`}>
        {tooltipContent()}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
      </div>
    </div>
  );
};


interface CampaignFormProps {
  value: any; 
  onChange: (field: string, val: any) => void; 
  disabled: boolean; 
  operatingMode: OperatingMode;
  onGenerateSuggestion: (field: string) => Promise<void>;
  activePreset: string;
}

const getPresetType = (preset: string): 'ecommerce' | 'b2b' | 'general' => {
  const lowerPreset = preset.toLowerCase();
  if (lowerPreset.includes('shopify')) return 'ecommerce';
  if (lowerPreset.includes('b2b') || lowerPreset.includes('saas')) return 'b2b';
  return 'general';
}

const CampaignForm: React.FC<CampaignFormProps> = ({ value, onChange, disabled, operatingMode, onGenerateSuggestion, activePreset }) => {
  const [kpiOptions, setKpiOptions] = useState([
    "Return on Ad Spend (ROAS)", "Conversion Rate", "Customer Acquisition Cost (CAC)", "Average Order Value (AOV)", "Customer Lifetime Value (LTV)", "Click-Through Rate (CTR)", "Add to Cart Rate", "Checkout Completion Rate"
  ]);
  const [newKpi, setNewKpi] = useState('');

  const [channelOptions, setChannelOptions] = useState(["TikTok", "Instagram", "Email", "YouTube", "Pinterest", "Facebook Ads"]);
  const [newChannel, setNewChannel] = useState('');

  const [customKpiDefinitions, setCustomKpiDefinitions] = useState<Record<string, { definition: string; isMarketingKpi: boolean }>>({});
  const [loadingKpi, setLoadingKpi] = useState<string | null>(null);

  const budgetDescriptions = {
    Low: "< $1,000. Good for initial testing, organic content focus, and single-channel experiments.",
    Medium: "$1,000 - $10,000. Suitable for scaling proven channels and running multi-week campaigns.",
    High: "> $10,000. Designed for aggressive growth, multi-channel strategies, and major product launches."
  };
  
  const kpiDefinitions: Record<string, string> = {
    "Return on Ad Spend (ROAS)": "Measures the revenue earned for each dollar spent on advertising. The single most important metric for ad profitability.",
    "Conversion Rate": "The percentage of website visitors who make a purchase. A direct measure of how effectively your store turns traffic into sales.",
    "Customer Acquisition Cost (CAC)": "The average cost to acquire a new customer. Essential for understanding the efficiency and profitability of your marketing campaigns.",
    "Average Order Value (AOV)": "The average amount customers spend per order. Increasing AOV is a powerful way to boost revenue without needing more traffic.",
    "Customer Lifetime Value (LTV)": "The total revenue a business can expect from a single customer account. A high LTV indicates strong customer loyalty and retention.",
    "Click-Through Rate (CTR)": "The percentage of people who click your ad or link after seeing it. A key indicator of how compelling your creative and copy are.",
    "Add to Cart Rate": "The percentage of visitors who add at least one item to their cart. A strong signal of product desire and effective product pages.",
    "Checkout Completion Rate": "The percentage of customers who start the checkout process and complete the purchase. A low rate can reveal friction points like shipping costs or complex forms."
  };

  const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);
    const placeholders = {
      objective: {
        ecommerce: "e.g., A Black Friday campaign to clear out inventory and maximize revenue.",
        b2b: "e.g., A Q4 lead generation campaign to fill the sales pipeline for our new AI feature.",
        general: "e.g., A summer campaign to increase brand awareness in a new target demographic."
      },
      duration: {
        customer: "e.g., 2 weeks, 1 month, Q4",
        teaching: "e.g., How long will this campaign run? A flash sale might be 48 hours.",
        intern: "A defined timeline creates urgency and focus. 'The month of October'."
      }
    };
    return {
      objective: {
        customer: placeholders.objective[presetType],
        teaching: "e.g., Link the campaign to a business need. Acquire new customers, increase AOV...",
        intern: "Give the campaign a clear purpose. 'Launch the new Spring collection' is a good start."
      },
      duration: placeholders.duration
    }
  };
  const placeholders = getPlaceholders(activePreset);

  const handleChannelChange = (channel: string) => {
    const newChannels = value.channels.includes(channel)
      ? value.channels.filter((c: string) => c !== channel)
      : [...value.channels, channel];
    onChange('channels', newChannels);
  };

  const handleKpiChange = (kpi: string) => {
    const newKpis = value.kpis.includes(kpi)
      ? value.kpis.filter((k: string) => k !== kpi)
      : [...value.kpis, kpi];
    onChange('kpis', newKpis);
  };

  const handleAddKpi = () => {
    const trimmedKpi = newKpi.trim();
    if (trimmedKpi && !kpiOptions.includes(trimmedKpi)) {
      setKpiOptions(prev => [...prev, trimmedKpi]);
      if (!value.kpis.includes(trimmedKpi)) {
        onChange('kpis', [...value.kpis, trimmedKpi]);
      }
      setNewKpi('');
    }
  };
  
  const handleFetchKpiDefinition = async (kpi: string) => {
    if (kpiDefinitions[kpi] || customKpiDefinitions[kpi] || loadingKpi === kpi) {
      return;
    }
    
    setLoadingKpi(kpi);
    try {
      const result = await getKpiDefinition(kpi);
      setCustomKpiDefinitions(prev => ({ ...prev, [kpi]: result }));
    } catch (error: any) {
      console.error("Failed to fetch KPI definition:", error);
      let errorMessage = "Could not fetch definition. Please try again.";
      if (error?.message?.includes('API_KEY')) {
          errorMessage = "Please select an API key in the header to use this feature.";
      } else if (error?.message?.includes('Requested entity was not found')) {
          errorMessage = "Your API key is invalid. Please select a new one in the header.";
      }
      setCustomKpiDefinitions(prev => ({ 
        ...prev, 
        [kpi]: { definition: errorMessage, isMarketingKpi: false }
      }));
    } finally {
      setLoadingKpi(null);
    }
  };

  const handleAddChannel = () => {
    const trimmedChannel = newChannel.trim();
    if (trimmedChannel && !channelOptions.includes(trimmedChannel)) {
      setChannelOptions(prev => [...prev, trimmedChannel]);
      if (!value.channels.includes(trimmedChannel)) {
        onChange('channels', [...value.channels, trimmedChannel]);
      }
      setNewChannel('');
    }
  };


  return (
    <div className="space-y-4">
      <FormField
        id="campaign-objective"
        label="WHAT'S YOUR MAIN BUSINESS OBJECTIVE?"
        placeholder={placeholders.objective[operatingMode]}
        value={value.objective}
        onChange={(val) => onChange('objective', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('objective')}
      />
       <div>
        <EnrichedLabel htmlFor="" text="KEY PERFORMANCE INDICATORS (KPIS)" operatingMode={operatingMode} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {kpiOptions.map(kpi => {
            const isCustom = !kpiDefinitions.hasOwnProperty(kpi);
            const isLoading = loadingKpi === kpi;
            let definition: string;
            let isMarketingTerm = true;

            if (!isCustom) {
                definition = kpiDefinitions[kpi];
            } else {
                const customDef = customKpiDefinitions[kpi];
                if (customDef) {
                    definition = customDef.definition;
                    isMarketingTerm = customDef.isMarketingKpi;
                } else {
                    definition = "Hover or click info icon for AI definition.";
                }
            }

            return (
                <KpiCheckbox
                  key={kpi}
                  kpi={kpi}
                  definition={definition}
                  isLoading={isLoading}
                  isCustom={isCustom}
                  isMarketingTerm={isMarketingTerm}
                  onFetchDefinition={handleFetchKpiDefinition}
                  isChecked={value.kpis.includes(kpi)}
                  onChange={() => handleKpiChange(kpi)}
                  disabled={disabled}
                />
            );
          })}
        </div>
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={newKpi}
            onChange={(e) => setNewKpi(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddKpi(); } }}
            placeholder="Add a new KPI..."
            disabled={disabled}
            className="flex-grow bg-background border border-border-color rounded-md text-text-primary p-2 text-sm focus:ring-1 focus:ring-secondary focus:border-transparent transition"
          />
          <button
            type="button"
            onClick={handleAddKpi}
            disabled={disabled || !newKpi.trim()}
            className="px-4 py-1 bg-secondary/20 text-secondary border border-secondary/50 rounded-lg text-sm font-semibold hover:bg-secondary hover:text-[#090D16] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>
      <div>
        <EnrichedLabel htmlFor="" text="TARGET MARKETING CHANNELS" operatingMode={operatingMode} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {channelOptions.map(channel => (
            <label key={channel} className={`flex items-center gap-2 p-3 rounded-md border transition-colors cursor-pointer ${value.channels.includes(channel) ? 'bg-secondary/20 border-secondary' : 'bg-background border-border-color'}`}>
              <input
                type="checkbox"
                checked={value.channels.includes(channel)}
                onChange={() => handleChannelChange(channel)}
                disabled={disabled}
                className="form-checkbox h-4 w-4 rounded bg-primary text-secondary focus:ring-secondary"
              />
              <span className="text-text-primary text-sm">{channel}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={newChannel}
            onChange={(e) => setNewChannel(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddChannel(); } }}
            placeholder="Add a new channel..."
            disabled={disabled}
            className="flex-grow bg-background border border-border-color rounded-md text-text-primary p-2 text-sm focus:ring-1 focus:ring-secondary focus:border-transparent transition"
          />
          <button
            type="button"
            onClick={handleAddChannel}
            disabled={disabled || !newChannel.trim()}
            className="px-4 py-1 bg-secondary/20 text-secondary border border-secondary/50 rounded-lg text-sm font-semibold hover:bg-secondary hover:text-[#090D16] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          id="campaign-duration"
          label="CAMPAIGN DURATION"
          placeholder={placeholders.duration[operatingMode]}
          value={value.duration}
          onChange={(val) => onChange('duration', val)}
          disabled={disabled}
          isTextarea
          rows={1}
          operatingMode={operatingMode}
          onGenerateSuggestion={() => onGenerateSuggestion('duration')}
        />
        <div>
          <EnrichedLabel htmlFor="" text="BUDGET LEVEL" operatingMode={operatingMode} />
          <div className="flex gap-2">
            {(["Low", "Medium", "High"] as const).map(level => (
              <div key={level} className="relative group flex-1">
                <label className={`w-full block text-center p-3 rounded-md border transition-colors cursor-pointer ${value.budget === level ? 'bg-secondary/20 border-secondary' : 'bg-background border-border-color'}`}>
                  <input
                    type="radio"
                    name="budget"
                    value={level}
                    checked={value.budget === level}
                    onChange={(e) => onChange('budget', e.target.value)}
                    disabled={disabled}
                    className="sr-only"
                  />
                  <span className="text-text-primary text-sm">{level}</span>
                </label>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-primary border border-border-color text-text-primary text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {budgetDescriptions[level]}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-border-color"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignForm;
