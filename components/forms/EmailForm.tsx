import React, { useEffect } from 'react';
import FormField from './FormField';
import { EnrichedLabel } from '../TeachingComponents';
import ComboboxTagInput from './ComboboxTagInput';
import { OperatingMode } from '../../App';

interface EmailFormProps {
  value: { type: string; product: string; offer: string; tone: string[]; };
  onChange: (field: string, value: any) => void;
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

const getSequenceTypes = (preset: string) => {
  const presetType = getPresetType(preset);
  switch (presetType) {
    case 'ecommerce':
      return [
        "Welcome Series (for new subscribers)",
        "Abandoned Cart Drip (to recover sales)",
        "Post-Purchase Follow-up (for reviews & repeat business)",
        "Win-Back Campaign (for lapsed customers)",
        "New Product Launch Announcement",
        "Promotional / Flash Sale",
        "Browse Abandonment (for non-cart viewers)",
      ];
    case 'b2b':
       return [
        "Lead Nurturing Sequence (for prospects)",
        "Onboarding Series (for new users)",
        "Feature Announcement",
        "Webinar / Event Promotion",
        "Win-Back Campaign (for churned users)",
        "Promotional / Special Offer"
      ];
    case 'general':
    default:
      return [
          "Welcome Series (for new subscribers)",
          "Promotional / Special Offer",
          "New Content Announcement",
          "Win-Back Campaign (for inactive subscribers)",
          "Event Promotion",
      ];
  }
};

const EmailForm: React.FC<EmailFormProps> = ({ value, onChange, disabled, operatingMode, onGenerateSuggestion, activePreset }) => {
  const sequenceTypes = getSequenceTypes(activePreset);

  useEffect(() => {
    const currentTypes = getSequenceTypes(activePreset);
    if (!currentTypes.includes(value.type)) {
      onChange('type', currentTypes[0]);
    }
  }, [activePreset, value.type, onChange]);

  const toneSuggestions = [
    "Helpful", "Inspirational", "Educational", "Promotional", "Urgent", "Friendly", "Exclusive", "Professional", "Authoritative"
  ];
  
 const getPlaceholders = (preset: string) => {
    const presetType = getPresetType(preset);

    const basePlaceholders: any = {
      product: {
          teaching: "What product, service, or topic best represents your brand's value in this email?",
          intern: "Focus on a single, clear subject to make a strong impression in each email.",
      },
      offer: {
          teaching: "What's an irresistible incentive to encourage the desired action?",
          intern: "A strong offer creates urgency. '10% off your first order' is a good start.",
      },
      tone: {
          customer: "e.g., Friendly, Urgent, Professional...",
          teaching: "How do you want the brand to feel in this specific email sequence?",
          intern: "Match the tone to the goal. A flash sale should sound urgent; a welcome email should be friendly.",
      }
    };
    
    const placeholdersByType = {
      ecommerce: {
        product: {
          "Welcome Series (for new subscribers)": "e.g., Our signature product or 'Bestsellers' collection",
          "Abandoned Cart Drip (to recover sales)": "The product(s) in the cart will be used automatically.",
          "Post-Purchase Follow-up (for reviews & repeat business)": "The product they just bought will be the focus.",
          "Win-Back Campaign (for lapsed customers)": "e.g., A new product they missed, or a popular bestseller",
          "New Product Launch Announcement": "e.g., The new 'Aura' smart lamp",
          "Promotional / Flash Sale": "e.g., The entire 'Summer Collection' or specific items on sale",
          "Browse Abandonment (for non-cart viewers)": "The product or category they viewed will be used.",
        },
        offer: {
          "Welcome Series (for new subscribers)": "e.g., 15% off first order, free shipping on orders over $50",
          "Abandoned Cart Drip (to recover sales)": "e.g., A special 10% discount to complete your order",
          "Post-Purchase Follow-up (for reviews & repeat business)": "e.g., 10% off your next purchase for leaving a review",
          "Win-Back Campaign (for lapsed customers)": "e.g., A special 'We Miss You' 25% discount",
          "New Product Launch Announcement": "e.g., Exclusive pre-order price, free gift with launch-day purchase",
          "Promotional / Flash Sale": "e.g., 40% off the Summer Collection for 24 hours",
          "Browse Abandonment (for non-cart viewers)": "e.g., A reminder of the item, perhaps with a 'Free Shipping' nudge",
        }
      },
      b2b: {
        product: {
          "Lead Nurturing Sequence (for prospects)": "e.g., Focus on a key pain point your service solves, like 'manual reporting'",
          "Onboarding Series (for new users)": "e.g., Key features to get started, tips for achieving their 'Aha!' moment",
          "Feature Announcement": "e.g., The launch of our new 'AI Analytics Pro' module",
          "Webinar / Event Promotion": "e.g., The topic of the webinar, like 'Mastering Project Management'",
          "Win-Back Campaign (for churned users)": "e.g., A major new feature they haven't seen, or an improved workflow",
          "Promotional / Special Offer": "e.g., A discount on Annual Plans",
        },
        offer: {
           "Lead Nurturing Sequence (for prospects)": "e.g., A free whitepaper, an exclusive case study download",
           "Onboarding Series (for new users)": "e.g., A checklist for success, a bonus tutorial video",
           "Feature Announcement": "e.g., Early access for loyal customers, a special launch discount",
           "Webinar / Event Promotion": "e.g., A free workbook for attendees, a recording of the session",
           "Win-Back Campaign (for churned users)": "e.g., 50% off your first month back, a free 1-on-1 strategy session",
           "Promotional / Special Offer": "e.g., A 48-hour 30% discount on all annual plans",
        }
      },
      general: {
        product: {
          "Welcome Series (for new subscribers)": "e.g., Your most popular content category or a flagship free resource",
          "Promotional / Special Offer": "e.g., The product, service, or membership being discounted",
          "New Content Announcement": "e.g., The title of the new blog post, video, or podcast episode",
          "Win-Back Campaign (for inactive subscribers)": "e.g., A roundup of your best content they may have missed",
          "Event Promotion": "e.g., The name and topic of the upcoming event or workshop",
        },
        offer: {
          "Welcome Series (for new subscribers)": "e.g., A link to your most valuable free guide or tool",
          "Promotional / Special Offer": "e.g., A 24-hour flash sale on your digital course",
          "New Content Announcement": "e.g., A special bonus for the first 100 readers, like a checklist",
          "Win-Back Campaign (for inactive subscribers)": "e.g., An exclusive discount code to a premium product",
          "Event Promotion": "e.g., An 'early bird' ticket price",
        }
      }
    };
    
    return {
        product: {
            customer: (placeholdersByType as any)[presetType]?.product[value.type] || '',
            ...basePlaceholders.product
        },
        offer: {
            customer: (placeholdersByType as any)[presetType]?.offer[value.type] || '',
            ...basePlaceholders.offer
        },
        tone: basePlaceholders.tone
    };
  };

  const placeholders = getPlaceholders(activePreset);

  return (
    <div className="space-y-4">
      <div>
        <EnrichedLabel htmlFor="email-type" text="WHAT TYPE OF EMAIL SEQUENCE?" operatingMode={operatingMode} />
        <select
          id="email-type"
          value={value.type}
          onChange={(e) => onChange('type', e.target.value)}
          disabled={disabled}
          className="w-full p-3 bg-background border border-border-color rounded-md text-text-primary focus:ring-2 focus:ring-secondary focus:border-transparent transition appearance-none"
          style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23a7a3b3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
        >
          {sequenceTypes.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <FormField
        id="email-product"
        label="WHAT IS THE PRODUCT FOCUS?"
        placeholder={placeholders.product[operatingMode]}
        value={value.product}
        onChange={(val) => onChange('product', val)}
        disabled={disabled}
        isTextarea
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('product')}
      />

      <FormField
        id="email-offer"
        label="WHAT IS THE MAIN OFFER / INCENTIVE?"
        placeholder={placeholders.offer[operatingMode]}
        value={value.offer}
        onChange={(val) => onChange('offer', val)}
        disabled={disabled}
        isTextarea
        rows={1}
        operatingMode={operatingMode}
        onGenerateSuggestion={() => onGenerateSuggestion('offer')}
      />

      <div>
        <EnrichedLabel htmlFor="tone-input" text="EMAIL VOICE & TONE:" operatingMode={operatingMode} />
        <ComboboxTagInput
          tags={value.tone}
          setTags={(tags) => onChange('tone', tags)}
          disabled={disabled}
          placeholder={placeholders.tone[operatingMode]}
          suggestions={toneSuggestions}
        />
      </div>
    </div>
  );
};

export default EmailForm;