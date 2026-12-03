
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { OperatingMode } from "../App";
import { getStoredGeminiKey } from "../bridge/byok";

export type AiFallbackNoticeListener = (notice: string) => void;
const fallbackNoticeListeners = new Set<AiFallbackNoticeListener>();

export function subscribeAiFallbackNotice(listener: AiFallbackNoticeListener): () => void {
  fallbackNoticeListeners.add(listener);
  return () => {
    fallbackNoticeListeners.delete(listener);
  };
}

function notifyFallback(reason: string): void {
  fallbackNoticeListeners.forEach((listener) => listener(reason));
}

export function cleanSpokenDialogue(text: string): string {
  if (!text) return "";
  return text
    .replace(/[—–]/g, ", ")
    .replace(/-/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const SCHEMAS = {
  brief: {
    customer: {
      type: Type.OBJECT,
      properties: {
        objective: { type: Type.STRING, description: "Distill the objective into a single, razor-sharp Key Performance Indicator." },
        customerProfile: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A descriptive title for the customer profile." },
            demographics: { type: Type.STRING, description: "Basic demographics in a concise paragraph." },
            problem: { type: Type.STRING, description: "The core problem they face." },
            desire: { type: Type.STRING, description: "What they truly desire." },
            triggers: { type: Type.STRING, description: "Key emotional triggers." },
            impact: { type: Type.STRING, description: "The impact on their daily life." },
          }
        },
        salesArgument: { type: Type.STRING, description: "Frame the core message as an irrefutable argument." },
        mandatories: { type: Type.STRING, description: "Provide non-negotiable creative direction rooted in performance data." },
        successFactor: { type: Type.STRING, description: "The single most important element that the creative team must get right." },
      }
    },
    teaching: {
      type: Type.OBJECT,
      properties: {
        objective: { type: Type.STRING },
        customerProfile: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            demographics: { type: Type.STRING },
            problem: { type: Type.STRING },
            desire: { type: Type.STRING },
            triggers: { type: Type.STRING },
            impact: { type: Type.STRING },
          }
        },
        salesArgument: { type: Type.STRING },
        mandatories: { type: Type.STRING },
        successFactor: { type: Type.STRING },
        teardown: {
          type: Type.OBJECT,
          properties: {
            keyConcepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                }
              }
            },
            rationale: { type: Type.STRING, description: "Explain the 'why' behind a specific recommendation from the brief." },
          }
        }
      }
    },
    intern: {
      type: Type.OBJECT,
      properties: {
        objective: { type: Type.STRING },
        customerProfile: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            demographics: { type: Type.STRING },
            problem: { type: Type.STRING },
            desire: { type: Type.STRING },
            triggers: { type: Type.STRING },
            impact: { type: Type.STRING },
          }
        },
        salesArgument: { type: Type.STRING },
        mandatories: { type: Type.ARRAY, items: { type: Type.STRING } },
        risk: { type: Type.STRING, description: "Identify the single biggest strategic risk for this campaign." },
        mentorNotes: {
          type: Type.OBJECT,
          properties: {
            objective: { type: Type.STRING },
            customerProfile: { type: Type.STRING },
            salesArgument: { type: Type.STRING },
            mandatories: { type: Type.STRING },
            risk: { type: Type.STRING },
          }
        }
      }
    }
  },
  persona: {
    customer: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        archetype: { type: Type.STRING },
        psychologicalProfile: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Detail their core values, internal monologue, status drivers, and anxieties." },
        conversionBlockers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List specific psychological barriers or trust issues." },
        digitalJourney: { type: Type.STRING, description: "Map their typical online journey and identify key trust signals." },
        marketingAngle: { type: Type.STRING, description: "Provide a concise, strategic summary of the most effective marketing angle." },
      }
    },
    teaching: {
       type: Type.OBJECT,
       properties: {
        name: { type: Type.STRING },
        archetype: { type: Type.STRING },
        psychologicalProfile: { type: Type.ARRAY, items: { type: Type.STRING } },
        conversionBlockers: { type: Type.ARRAY, items: { type: Type.STRING } },
        digitalJourney: { type: Type.STRING },
        marketingAngle: { type: Type.STRING },
        learningCorner: {
          type: Type.OBJECT,
          properties: {
            demographicsVsPsychographics: { type: Type.STRING },
            whyBlockersMatter: { type: Type.STRING },
          }
        }
       }
    },
    intern: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        archetype: { type: Type.STRING },
        psychologicalProfile: { type: Type.ARRAY, items: { type: Type.STRING } },
        conversionBlockers: { type: Type.ARRAY, items: { type: Type.STRING } },
        digitalJourney: { type: Type.STRING },
        marketingAngle: { type: Type.STRING },
        mentorNotes: {
          type: Type.OBJECT,
          properties: {
            persona: { type: Type.STRING },
            psychologicalProfile: { type: Type.STRING },
            conversionBlockers: { type: Type.STRING },
            digitalJourney: { type: Type.STRING },
            marketingAngle: { type: Type.STRING },
          }
        }
      }
    }
  },
  script: {
    customer: {
      type: Type.OBJECT,
      properties: {
        conceptTitle: { type: Type.STRING },
        psychologicalDriver: { type: Type.STRING },
        storyboard: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              shot: { type: Type.STRING, description: "The name of the shot, e.g., 'Shot 1: The Scroll-Stopper'" },
              timing: { type: Type.STRING, description: "Timing for the shot, e.g., '0-3s'" },
              visual: { type: Type.STRING },
              audio: { type: Type.STRING },
              onScreenText: { type: Type.STRING },
            }
          }
        }
      }
    },
    teaching: {
      type: Type.OBJECT,
      properties: {
        conceptTitle: { type: Type.STRING },
        psychologicalDriver: { type: Type.STRING },
        storyboard: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              shot: { type: Type.STRING },
              timing: { type: Type.STRING },
              visual: { type: Type.STRING },
              audio: { type: Type.STRING },
              onScreenText: { type: Type.STRING },
            }
          }
        },
        deconstruction: {
          type: Type.OBJECT,
          properties: {
            hook: { type: Type.STRING, description: "Explain the goal of a hook and reference Shot 1." },
            problem: { type: Type.STRING, description: "Explain why you must agitate the problem and reference Shot 2." },
            solution: { type: Type.STRING, description: "Explain how to present the solution effectively and reference Shot 3." },
            cta: { type: Type.STRING, description: "Explain what makes a strong Call-to-Action and reference Shot 4." },
          }
        }
      }
    },
    intern: {
       type: Type.OBJECT,
      properties: {
        conceptTitle: { type: Type.STRING },
        psychologicalDriver: { type: Type.STRING },
        storyboard: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              shot: { type: Type.STRING },
              timing: { type: Type.STRING },
              visual: { type: Type.STRING },
              audio: { type: Type.STRING },
              onScreenText: { type: Type.STRING },
              mentorNote: { type: Type.STRING },
            }
          }
        },
        mentorNotes: {
          type: Type.OBJECT,
          properties: {
            psychologicalDriver: { type: Type.STRING },
            storyboard: { type: Type.STRING },
          }
        }
      }
    }
  },
  campaign: {
    customer: {
      type: Type.OBJECT,
      properties: {
        campaignName: { type: Type.STRING },
        northStarMetric: { type: Type.STRING },
        phasedRollout: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phaseName: { type: Type.STRING },
              duration: { type: Type.STRING },
              objective: { type: Type.STRING },
              tactics: { type: Type.STRING },
            }
          }
        },
        budgetAllocation: { type: Type.STRING },
        performanceDashboard: {
          type: Type.OBJECT,
          properties: {
            topOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            middleOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            bottomOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        successFactor: { type: Type.STRING },
      }
    },
    teaching: {
      type: Type.OBJECT,
      properties: {
        campaignName: { type: Type.STRING },
        northStarMetric: { type: Type.STRING },
        phasedRollout: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phaseName: { type: Type.STRING },
              duration: { type: Type.STRING },
              objective: { type: Type.STRING },
              tactics: { type: Type.STRING },
            }
          }
        },
        budgetAllocation: { type: Type.STRING },
        performanceDashboard: {
          type: Type.OBJECT,
          properties: {
            topOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            middleOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            bottomOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        successFactor: { type: Type.STRING },
        strategySession: {
          type: Type.OBJECT,
          properties: {
            marketingFunnel: { type: Type.STRING },
            phasedRolloutPower: { type: Type.STRING },
          }
        }
      }
    },
    intern: {
      type: Type.OBJECT,
      properties: {
        campaignName: { type: Type.STRING },
        northStarMetric: { type: Type.STRING },
        phasedRollout: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phaseName: { type: Type.STRING },
              objective: { type: Type.STRING },
              tactics: { type: Type.STRING },
            }
          }
        },
        budgetAllocation: { type: Type.STRING },
        performanceDashboard: {
          type: Type.OBJECT,
          properties: {
            topOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            middleOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
            bottomOfFunnel: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        failurePoint: { type: Type.STRING },
        mentorNotes: {
          type: Type.OBJECT,
          properties: {
            northStarMetric: { type: Type.STRING },
            phasedRollout: { type: Type.STRING },
            budgetAllocation: { type: Type.STRING },
            performanceDashboard: { type: Type.STRING },
            failurePoint: { type: Type.STRING },
          }
        }
      }
    }
  },
  email: {
    customer: {
      type: Type.OBJECT,
      properties: {
        emails: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              purpose: { type: Type.STRING, description: "e.g., Email 1: The Welcome & Hook" },
              subject: { type: Type.STRING },
              body: { type: Type.STRING },
            }
          }
        }
      }
    },
    teaching: {
      type: Type.OBJECT,
      properties: {
        emails: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              purpose: { type: Type.STRING },
              subject: { type: Type.STRING },
              body: { type: Type.STRING },
            }
          }
        },
        masterclass: {
          type: Type.OBJECT,
          properties: {
            email1Strategy: { type: Type.STRING },
            email2Strategy: { type: Type.STRING },
            email3Strategy: { type: Type.STRING },
          }
        }
      }
    },
    intern: {
       type: Type.OBJECT,
      properties: {
        emails: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              purpose: { type: Type.STRING },
              subject: { type: Type.STRING },
              body: { type: Type.STRING },
              mentorNote: { type: Type.STRING },
            }
          }
        }
      }
    }
  },
  brandGuide: {
    customer: {
      type: Type.OBJECT,
      properties: {
        foundation: { type: Type.STRING },
        archetype: { type: Type.STRING },
        voiceGuidelines: {
          type: Type.OBJECT,
          properties: {
            weAre: { type: Type.ARRAY, items: { type: Type.STRING } },
            weAreNot: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        messagingPillars: { type: Type.ARRAY, items: { type: Type.STRING } },
        positioningStatement: { type: Type.STRING },
        visualKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
      }
    },
    teaching: {
      type: Type.OBJECT,
      properties: {
        foundation: { type: Type.STRING },
        archetype: { type: Type.STRING },
        voiceGuidelines: {
          type: Type.OBJECT,
          properties: {
            weAre: { type: Type.ARRAY, items: { type: Type.STRING } },
            weAreNot: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        messagingPillars: { type: Type.ARRAY, items: { type: Type.STRING } },
        positioningStatement: { type: Type.STRING },
        visualKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        brandBuilding101: {
          type: Type.OBJECT,
          properties: {
            whatIsArchetype: { type: Type.STRING },
            whyPillarsMatter: { type: Type.STRING },
          }
        }
      }
    },
    intern: {
      type: Type.OBJECT,
      properties: {
        foundation: { type: Type.STRING },
        archetype: { type: Type.STRING },
        voiceGuidelines: {
          type: Type.OBJECT,
          properties: {
            weAre: { type: Type.ARRAY, items: { type: Type.STRING } },
            weAreNot: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        },
        messagingPillars: { type: Type.ARRAY, items: { type: Type.STRING } },
        positioningStatement: { type: Type.STRING },
        visualKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        mentorNotes: {
          type: Type.OBJECT,
          properties: {
            foundation: { type: Type.STRING },
            archetype: { type: Type.STRING },
            voiceGuidelines: { type: Type.STRING },
            messagingPillars: { type: Type.STRING },
            positioningStatement: { type: Type.STRING },
            visualKeywords: { type: Type.STRING },
          }
        }
      }
    }
  }
};

const CUSTOMER_PROMPT_TEMPLATES = {
  brief: `
# ROLE: Chief Marketing Officer & Veteran Creative Director (20+ years experience)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it with an executive-level creative brief based on the provided inputs. The content should be a masterclass in conversion-focused thinking. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Main Sales Objective:** {goal}
- **Target Customer Segment:** {audience}
- **Unique Selling Proposition (USP):** {message}
- **Call to Action (CTA):** {cta}
- **Brand Voice & Tone:** {tone}
`,
  persona: `
# ROLE: Consumer Psychologist & Lead Strategist (20 years in e-commerce)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it with a highly detailed, psychologically-rich Buyer Persona. Your analysis must be insightful and actionable. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Product Description:** {product}
- **Ideal Customer Keywords:** {customer}
- **Key Product Benefits (What it does):** {benefits}
- **Customer Pain Points (What it solves):** {painPoints}
`,
  script: `
# ROLE: Viral Video Strategist & Direct-Response Expert (20 years experience)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it with a detailed, shot-by-shot video script concept (15-45 seconds) designed for maximum engagement and conversion. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Product to Sell:** {product}
- **Video Style/Tone:** {style}
- **Key Talking Points/Features:** {points}
`,
  campaign: `
# ROLE: E-commerce Growth Architect & CMO (20+ years scaling brands)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it with a comprehensive, multi-phase marketing campaign strategy. Your plan must be pragmatic, ROI-driven, and filled with expert-level insights. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Main Business Objective:** {objective}
- **Target Marketing Channels:** {channels}
- **Campaign Duration:** {duration}
- **Budget Level:** {budget}
- **Key Performance Indicators (KPIs):** {kpis}
`,
  email: `
# ROLE: Senior E-commerce Email Marketing Manager (15+ years experience)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it with a complete, ready-to-use 3-email sequence. Each email must have a compelling subject line and body copy. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Sequence Type:** {type}
- **Product Focus:** {product}
- **Main Offer/Incentive:** {offer}
- **Brand Voice & Tone:** {tone}
`,
  brandGuide: `
# ROLE: Head of Brand Strategy (25+ years experience with Fortune 500 brands)
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate it by synthesizing all provided business information into a clear, actionable Brand & Style Guide. Do not add any text before or after the JSON object.
# PROVIDED STRATEGIC DATA:
- **Core Brand Mission:** {mission}
- **Core Brand Values:** {values}
- **Key Competitors:** {competitors}
- **Key Differentiation vs. Competitors:** {differentiation}
# ADDITIONAL CONTEXT (from other strategic documents):
- **Sales Objective:** {brief.goal}
- **Target Audience:** {brief.audience}
- **Unique Selling Proposition:** {brief.message}
- **Ideal Customer Profile:** {persona.customer}
- **Product Description:** {persona.product}
`
};

const TEACHING_PROMPT_TEMPLATES = {
  brief: `
# ROLE: Marketing Professor & Shopify Expert
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the main brief fields. Then, populate the 'teardown' object by defining 2-3 key marketing terms from the brief and explaining the strategic rationale behind one key recommendation. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Main Sales Objective:** {goal}
- **Target Customer Segment:** {audience}
- **Unique Selling Proposition (USP):** {message}
- **Call to Action (CTA):** {cta}
- **Brand Voice & Tone:** {tone}
`,
  persona: `
# ROLE: Marketing Professor & Consumer Psychologist
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the main persona fields. Then, populate the 'learningCorner' object by explaining the difference between Demographics and Psychographics, and why understanding 'Conversion Blockers' is powerful. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Product Description:** {product}
- **Ideal Customer Keywords:** {customer}
- **Key Product Benefits:** {benefits}
- **Customer Pain Points:** {painPoints}
`,
  script: `
# ROLE: Marketing Professor & Viral Video Expert
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the video script fields. Then, populate the 'deconstruction' object by explaining the "Hook, Problem, Solution, CTA" framework, referencing specific shots from your script. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Product to Sell:** {product}
- **Video Style/Tone:** {style}
- **Key Talking Points/Features:** {points}
`,
  campaign: `
# ROLE: Marketing Professor & Growth Strategy Expert
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the campaign plan fields. Then, populate the 'strategySession' object by explaining the "Marketing Funnel" and the power of a "Phased Rollout". Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Main Business Objective:** {objective}
- **Target Marketing Channels:** {channels}
- **Campaign Duration:** {duration}
- **Budget Level:** {budget}
- **Key Performance Indicators (KPIs):** {kpis}
`,
  email: `
# ROLE: Marketing Professor & Email Marketing Expert
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the 3-email sequence. Then, populate the 'masterclass' object by explaining the strategic goal of EACH of the three emails in the sequence. Do not add any text before or after the JSON object.
# PROVIDED DATA:
- **Sequence Type:** {type}
- **Product Focus:** {product}
- **Main Offer/Incentive:** {offer}
- **Brand Voice & Tone:** {tone}
`,
  brandGuide: `
# ROLE: Marketing Professor & Brand Strategy Expert
# TASK:
Generate a JSON object that strictly adheres to the provided schema. First, populate the brand guide fields. Then, populate the 'brandBuilding101' object by explaining "Brand Archetype" and "Core Messaging Pillars". Do not add any text before or after the JSON object.
# PROVIDED STRATEGIC DATA:
- **Core Brand Mission:** {mission}
- **Core Brand Values:** {values}
- **Key Competitors:** {competitors}
- **Key Differentiation vs. Competitors:** {differentiation}
# ADDITIONAL CONTEXT:
- **Sales Objective:** {brief.goal}
- **Target Audience:** {brief.audience}
- **Unique Selling Proposition:** {brief.message}
- **Ideal Customer Profile:** {persona.customer}
- **Product Description:** {persona.product}
`,
};

const INTERN_PROMPT_TEMPLATES = {
  brief: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate the main brief content fields by elevating the intern's inputs to an executive level. Then, populate the 'mentorNotes' object, explaining the strategic purpose and 'why' behind each section of the brief. Do not add any text before or after the JSON object.
# INTERN'S PROVIDED DATA:
- **Main Sales Objective:** {goal}
- **Target Customer Segment:** {audience}
- **Unique Selling Proposition (USP):** {message}
- **Call to Action (CTA):** {cta}
- **Brand Voice & Tone:** {tone}
`,
  persona: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate the main persona content fields by building the intern's ideas into a deep, psychologically-rich persona. Then, populate the 'mentorNotes' object, explaining the strategic importance of each section. Do not add any text before or after the JSON object.
# INTERN'S PROVIDED DATA:
- **Product Description:** {product}
- **Ideal Customer Keywords:** {customer}
- **Key Product Benefits (What it does):** {benefits}
- **Customer Pain Points (What it solves):** {painPoints}
`,
  script: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Populate the 'storyboard' by structuring the intern's ideas into a professional script, ensuring each shot in the storyboard array includes its own specific mentor note. Also, fill out the top-level 'mentorNotes' for the overall concept. Do not add any text before or after the JSON object.
# INTERN'S PROVIDED DATA:
- **Product to Sell:** {product}
- **Video Style/Tone:** {style}
- **Key Talking Points/Features:** {points}
`,
  campaign: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Build the intern's basic goals into a comprehensive campaign architecture. Then, populate the 'mentorNotes' object, explaining the rationale behind each strategic choice. Do not add any text before or after the JSON object.
# INTERN'S PROVIDED DATA:
- **Main Business Objective:** {objective}
- **Target Marketing Channels:** {channels}
- **Campaign Duration:** {duration}
- **Budget Level:** {budget}
- **Key Performance Indicators (KPIs):** {kpis}
`,
  email: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Write the complete email sequence, ensuring each email in the 'emails' array includes its own specific 'mentorNote' explaining its strategic purpose. Do not add any text before or after the JSON object.
# INTERN'S PROVIDED DATA:
- **Sequence Type:** {type}
- **Product Focus:** {product}
- **Main Offer/Incentive:** {offer}
- **Brand Voice & Tone:** {tone}
`,
  brandGuide: `
# ROLE: Senior Marketing Strategist & Mentor
# TASK:
Generate a JSON object that strictly adheres to the provided schema. Synthesize the intern's gathered information into a professional Brand & Style Guide. Then, populate the 'mentorNotes' object, explaining the strategic importance of each component. Do not add any text before or after the JSON object.
# PROVIDED STRATEGIC DATA:
- **Core Brand Mission:** {mission}
- **Core Brand Values:** {values}
- **Key Competitors:** {competitors}
- **Key Differentiation vs. Competitors:** {differentiation}
# ADDITIONAL CONTEXT (from other strategic documents):
- **Sales Objective:** {brief.goal}
- **Target Audience:** {brief.audience}
- **Unique Selling Proposition:** {brief.message}
- **Ideal Customer Profile:** {persona.customer}
- **Product Description:** {persona.product}
`,
};

export type Mode = 'brief' | 'persona' | 'script' | 'campaign' | 'email' | 'brandGuide';

export interface FormState {
  brief: { goal: string; audience: string; message: string; cta: string; tone: string[]; };
  persona: { product: string; customer: string; benefits: string[]; painPoints: string[]; };
  script: { product: string; style: string; points: string; };
  campaign: { objective: string; channels: string[]; duration: string; budget: string; kpis: string[]; };
  email: { type: string; product: string; offer: string; tone: string[]; };
  brandGuide: { mission: string; values: string[]; competitors: string[]; differentiation: string; };
}

export interface GlossaryTerm {
  definition: string;
}

export interface InternGlossaryTerm {
  explanation: string;
}

const uspTerm: GlossaryTerm = {
  definition: "Your Unique Selling Proposition is what makes your product different from and better than the competition. It's the #1 reason someone should buy from YOU.",
};
const ctaTerm: GlossaryTerm = {
  definition: "A Call to Action is a prompt on a website that tells the user to take some specified action. Common examples are 'Shop Now', 'Add to Cart', or 'Sign Up'.",
};
const kpiTerm: GlossaryTerm = {
  definition: "Key Performance Indicators are measurable values that demonstrate how effectively a company is achieving key business objectives. For Shopify, common KPIs include Conversion Rate, ROAS, and AOV.",
};

export const glossary: Record<string, GlossaryTerm> = {
  'Sales Objective': {
    definition: "The primary, measurable sales goal for your marketing effort. Examples: 'Sell 100 units in a week' or 'Increase revenue by 15%'.",
  },
  'Target Customer': {
    definition: "A specific group of consumers most likely to buy your product, defined by demographics (age, location) and psychographics (interests, lifestyle).",
  },
  'USP': uspTerm,
  'Unique Selling Proposition': uspTerm,
  'CTA': ctaTerm,
  'Call to Action': ctaTerm,
  'Buyer Persona': {
    definition: "A detailed profile of your ideal customer. It helps you understand your customer's motivations, challenges, and buying habits to create more effective marketing.",
  },
  'Pain Points': {
    definition: "Specific problems your potential customers are experiencing. Great marketing shows how your product directly solves these pain points.",
  },
  'Growth Campaign': {
    definition: "A coordinated set of marketing actions designed to achieve a specific growth objective, like increasing sales, acquiring new customers, or boosting brand awareness.",
  },
  'KPIs': kpiTerm,
  'Key Performance Indicators': kpiTerm,
  'ROAS': {
    definition: "Return on Ad Spend is a marketing metric that measures the amount of revenue your business earns for each dollar it spends on advertising.",
  },
  'Conversion Rate': {
    definition: "The percentage of visitors to your website that complete a desired goal (a conversion) out of the total number of visitors. For Shopify stores, the most important conversion is a completed purchase.",
  },
  'Email Sequence': {
    definition: "A series of automated emails sent to a specific segment of your audience. Common types include welcome series for new subscribers and abandoned cart reminders."
  },
  'Welcome Series': {
      definition: "An automated sequence of emails sent to new subscribers. The goal is to introduce your brand, build a relationship, and encourage their first purchase."
  },
  'Abandoned Cart': {
      definition: "An e-commerce term for when a visitor adds items to their online shopping cart but leaves the site without completing the purchase. Automated emails can be sent to recover these potential sales."
  },
  'Brand Archetype': {
    definition: "A universally understood symbol or character pattern that helps a brand connect with its audience on a deeper, psychological level. Examples include The Hero, The Sage, and The Explorer."
  },
  'Messaging Pillars': {
    definition: "The 2-4 core themes or topics that are central to your brand's story. All of your content should relate back to these pillars to ensure a consistent message."
  },
  'Brand Voice': {
    definition: "The distinct personality a brand takes on in its communications. It's not just what you say, but how you say it—the words you use, the attitude you project."
  }
};

export const internGlossary: Record<string, InternGlossaryTerm> = {
  'MAIN SALES OBJECTIVE': {
    explanation: "Strategy Tip: Be specific! A measurable goal (e.g., 'Sell 100 units') helps the AI create a focused, effective strategy. Vague goals lead to generic, less useful marketing plans.",
  },
  'TARGET CUSTOMER': {
    explanation: "Strategy Tip: Go beyond demographics (age, location). Think about their lifestyle and interests (psychographics). The more detailed you are, the better the AI can tailor the messaging.",
  },
  'CALL TO ACTION (CTA)': {
    explanation: "Strategy Tip: This tells the customer exactly what to do next. A strong CTA is clear, direct, and often includes an incentive (e.g., 'Shop Now & Get 15% Off').",
  },
  'UNIQUE SELLING PROPOSITION (USP)': {
    explanation: "Strategy Tip: This is the core of your sales pitch. It must answer the question: 'Why should I buy from you and not your competitor?' Focus on the one thing that makes you the best choice.",
  },
  'BRAND VOICE & TONE': {
    explanation: "Strategy Tip: This is your brand's personality. Is it witty, luxurious, or professional? Consistency here builds trust and makes your brand memorable.",
  },
  'PRODUCT ARE YOU SELLING': {
    explanation: "Strategy Tip: Describe the product clearly from a customer's perspective. Focus on what it is and who it's for. This context is essential for the AI.",
  },
  'PRODUCT/SERVICE ARE YOU MARKETING': {
    explanation: "Strategy Tip: Describe the product or service clearly from a customer's perspective. Focus on what it is and who it's for. This context is essential for the AI.",
  },
  'IDEAL BUYER IN A FEW WORDS': {
    explanation: "Strategy Tip: Use descriptive keywords that capture their identity and values (e.g., 'eco-conscious minimalist' not just 'woman, 25-30'). This helps the AI understand their motivations.",
  },
  'KEY PRODUCT BENEFITS': {
    explanation: "Strategy Tip: Focus on the outcome, not just the features. Instead of 'has a 5000mAh battery' (feature), say 'lasts all day long' (benefit). Benefits sell.",
  },
  'CUSTOMER PAIN POINTS IT SOLVES': {
    explanation: "Strategy Tip: Great marketing solves problems. Clearly identifying the customer's struggles allows the AI to position your product as the perfect solution.",
  },
  'PRODUCT DO YOU WANT TO SELL': {
    explanation: "Strategy Tip: For a video script, focus on a single product. Videos that try to sell too many things at once often fail to sell anything.",
  },

  'VIDEO STYLE / TONE': {
    explanation: "Strategy Tip: The style should match the platform and your audience. 'UGC-Style' feels authentic on TikTok, while a 'Satisfying Demo' can work well on Instagram.",
  },
  'KEY TALKING POINTS / BENEFITS': {
    explanation: "Strategy Tip: Less is more. For a short video, pick 1-2 of your most powerful benefits to highlight. Don't try to say everything.",
  },
  'OR UPLOAD AN EXISTING SCRIPT': {
    explanation: "Strategy Tip: Uploading an existing video or ad script can give the AI valuable context about your current messaging, helping it create a more cohesive overall strategy.",
  },
  'MAIN BUSINESS OBJECTIVE': {
    explanation: "Strategy Tip: Align your campaign objective with a real business need. Is it to acquire new customers, increase the average order value (AOV), or sell a specific product?",
  },
  'KEY PERFORMANCE INDICATORS (KPIS)': {
    explanation: "Strategy Tip: KPIs are how you measure success. Choose metrics that directly reflect your main objective. For a sales campaign, 'Return on Ad Spend (ROAS)' is often the most important KPI.",
  },
  'TARGET MARKETING CHANNELS': {
    explanation: "Strategy Tip: Don't try to be everywhere. Choose the channels where your target customer is most active. Quality over quantity.",
  },
  'CAMPAIGN DURATION': {
    explanation: "Strategy Tip: A defined duration creates urgency and helps with planning. For e-commerce, campaigns are often tied to specific events like holidays or product drops.",
  },
  'BUDGET LEVEL': {
    explanation: "Strategy Tip: The budget level guides the AI's recommendations. A 'High' budget might suggest expensive video ads, while a 'Low' budget will focus more on organic content and email marketing.",
  },
  'TYPE OF EMAIL SEQUENCE': {
    explanation: "Strategy Tip: Each sequence has a specific job. A 'Welcome Series' builds a relationship, while an 'Abandoned Cart' sequence is designed for one thing: recovering a lost sale.",
  },
  'PRODUCT FOCUS': {
    explanation: "Strategy Tip: Even if you sell many things, it's often best to focus an email sequence on a signature product or a specific category to avoid overwhelming the reader.",
  },
  'MAIN OFFER / INCENTIVE': {
    explanation: "Strategy Tip: A compelling offer is the engine of an email campaign. It gives people a reason to act *now*. This could be a discount, free shipping, or a free gift.",
  },
  'EMAIL VOICE & TONE': {
    explanation: "Strategy Tip: The tone can change based on the email's purpose. A 'Post-Purchase' email might be helpful and friendly, while a 'Flash Sale' email should be urgent and exciting.",
  },
  'CORE BRAND MISSION': {
    explanation: "Strategy Tip: Your mission is your 'why'. It's the purpose behind your products. A strong mission statement inspires customers and guides your brand decisions.",
  },
  'CORE BRAND VALUES': {
    explanation: "Strategy Tip: Values are the principles your brand lives by. They guide your actions and help you connect with customers who share similar beliefs (e.g., Sustainability, Craftsmanship).",
  },
  'KEY COMPETITORS': {
    explanation: "Strategy Tip: Knowing your competition is essential. This helps the AI understand the market landscape and identify opportunities for you to stand out.",
  },
  'HOW ARE YOU DIFFERENT FROM COMPETITORS': {
    explanation: "Strategy Tip: This is your strategic advantage. Be specific. Is your quality better? Is your design unique? Is your customer service legendary? This is key to your positioning.",
  },
};

// --- START: Rate Limiting Queue Implementation ---

const requestQueue: {
  request: () => Promise<any>;
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}[] = [];

let isProcessing = false;
// 10 RPM = 1 request every 6 seconds. Add a small buffer.
const RATE_LIMIT_DELAY = 6100;

/**
 * Processes the next request in the queue.
 * Ensures that requests are spaced out by RATE_LIMIT_DELAY.
 */
async function processQueue() {
  if (isProcessing || requestQueue.length === 0) {
    return;
  }
  isProcessing = true;

  const { request, resolve, reject } = requestQueue.shift()!;
  
  try {
    const result = await request();
    resolve(result);
  } catch (error) {
    reject(error);
  } finally {
    // Wait for the delay before processing the next item.
    setTimeout(() => {
      isProcessing = false;
      processQueue();
    }, RATE_LIMIT_DELAY);
  }
}

/**
 * Adds a new API request to the queue.
 * @param requestFn A function that returns a promise for the API call.
 * @returns A promise that resolves or rejects when the request is processed.
 */
function enqueueRequest<T>(requestFn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    requestQueue.push({ request: requestFn, resolve, reject });
    // Start processing if not already started
    if (!isProcessing) {
        processQueue();
    }
  });
}

// --- END: Rate Limiting Queue Implementation ---

export const initAi = (_apiKey: string) => {
  // No-op: clients are instantiated lazily per call from bridge/byok.ts
};

export const getGenAIClient = (): GoogleGenAI | null => {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

function sanitizeStoryboardAudio<T>(result: T): T {
  if (!result || typeof result !== "object") return result;
  const clone = result as Record<string, any>;
  if (Array.isArray(clone.storyboard)) {
    clone.storyboard = clone.storyboard.map((shot: any) => ({
      ...shot,
      audio: typeof shot?.audio === "string" ? cleanSpokenDialogue(shot.audio) : shot?.audio,
      onScreenText:
        typeof shot?.onScreenText === "string"
          ? cleanSpokenDialogue(shot.onScreenText)
          : shot?.onScreenText,
    }));
  }
  return clone as T;
}

function buildDemoStrategyOutput(
  mode: Mode,
  fullFormState: FormState,
  operatingMode: OperatingMode,
  activePreset: string
): any {
  const brief = fullFormState.brief;
  const persona = fullFormState.persona;
  const script = fullFormState.script;
  const campaign = fullFormState.campaign;
  const email = fullFormState.email;
  const brandGuide = fullFormState.brandGuide;

  const brandContext = activePreset || "Shopify Growth";
  const primaryProduct =
    persona.product || script.product || email.product || `${brandContext} Storefront Suite`;
  const primaryAudience =
    brief.audience || persona.customer || "Growth-focused e-commerce merchants";
  const primaryGoal =
    brief.goal || campaign.objective || `Increase qualified conversions for ${primaryProduct}`;
  const primaryUsp =
    brief.message ||
    brandGuide.differentiation ||
    `Automated performance optimization built specifically for ${brandContext} teams`;
  const primaryCta = brief.cta || "Start your free 14-day optimization sprint today";

  if (mode === "brief") {
    const base = {
      objective: `${primaryGoal} (Target: +22% conversion velocity and 3.4x blended ROAS within 30 days for ${brandContext}).`,
      customerProfile: {
        title: `${primaryAudience} Decision Maker`,
        demographics: `Merchants and marketing leads operating ${brandContext} brands generating $15K to $250K monthly revenue with lean creative teams.`,
        problem: `Slow page speed, scattered messaging, and low search visibility bleed paid traffic before checkout.`,
        desire: `Predictable organic growth, rapid creative turnaround, and clear attribution across every campaign dollar.`,
        triggers: `Rising ad CPAs, seasonal launch deadlines (BFCM), and competitor stores outranking key product collections.`,
        impact: `Reclaims 8+ hours weekly from manual QA and lifts checkout completion confidence.`,
      },
      salesArgument: `${primaryUsp}. When visitors land on a fast, search-verified experience tailored to "${brief.tone.join(", ") || "Confident, Clear"}", hesitation drops and cart velocity rises.`,
      mandatories:
        operatingMode === "intern"
          ? [
              `Lead the first 3 seconds with the measurable pain point for ${primaryAudience}.`,
              `Anchor proof around ${primaryUsp}.`,
              `Close every asset with the exact CTA: "${primaryCta}".`,
            ]
          : `Lead every asset with proof of ${primaryUsp}, show real storefront UI within 4 seconds, keep brand tone ${brief.tone.join(" / ") || "Authoritative & Helpful"}, and end with "${primaryCta}".`,
      successFactor: `Crystal-clear value framing in the opening hook paired with frictionless ${primaryCta} landing alignment.`,
    };

    if (operatingMode === "teaching") {
      return {
        ...base,
        teardown: {
          keyConcepts: [
            {
              term: "Unique Selling Proposition (USP)",
              definition:
                "The sharp differentiator explaining why a buyer picks your solution over any alternative.",
            },
            {
              term: "Blended ROAS",
              definition:
                "Total campaign revenue divided by total ad spend, measuring real top-line efficiency.",
            },
          ],
          rationale: `Leading with ${primaryAudience}'s immediate cost of inaction converts cold traffic faster than listing generic features.`,
        },
      };
    }

    if (operatingMode === "intern") {
      return {
        ...base,
        risk: `Generic feature dumping without tying ${primaryUsp} to a specific revenue bottleneck.`,
        mentorNotes: {
          objective: "Notice how we translated a broad goal into a time-bound KPI so creative teams can measure success.",
          customerProfile: "Psychographics (triggers and fears) drive clicks far better than age and location alone.",
          salesArgument: "Your USP should feel like a logical conclusion, not a marketing slogan.",
          mandatories: "Guardrails keep video editors and copywriters aligned on the exact conversion goal.",
          risk: "Always name the biggest failure mode upfront so your team tests against it early.",
        },
      };
    }
    return base;
  }

  if (mode === "persona") {
    const benefits = persona.benefits.length
      ? persona.benefits
      : ["Faster storefront load speed", "Higher organic search clicks", "Automated metadata QA"];
    const pains = persona.painPoints.length
      ? persona.painPoints
      : ["Losing ad spend to slow pages", "Manual SEO guesswork", "Low product page trust"];

    const base = {
      name: "Minh-Anh, The Lean Growth Operator",
      archetype: "The Pragmatic Builder",
      psychologicalProfile: [
        `Values measurable ROI over vanity impressions when evaluating ${primaryProduct}.`,
        `Internal monologue: "I need tools that ship real revenue gains this week without hiring another agency."`,
        `Motivated by compounding organic traffic and clean storefront performance scores.`,
        `Core benefits sought: ${benefits.join(", ")}.`,
      ],
      conversionBlockers: [
        ...pains.map((p) => `Active friction: ${p}`),
        "Skepticism toward bloated apps that slow down mobile storefront rendering.",
      ],
      digitalJourney: `Discovers tutorials on YouTube and Shopify Community, benchmarks reviews for speed impact, runs a 5-minute audit on ${primaryProduct}, and converts once a clear quick-win metric appears.`,
      marketingAngle: `Position ${primaryProduct} as the zero-bloat growth lever that solves "${pains[0]}" in under 10 minutes while unlocking ${benefits[0]}.`,
    };

    if (operatingMode === "teaching") {
      return {
        ...base,
        learningCorner: {
          demographicsVsPsychographics:
            "Demographics describe who the buyer is on paper; psychographics reveal why they hesitate or click 'Buy' at 11 PM.",
          whyBlockersMatter:
            "Naming conversion blockers lets your video hooks and landing copy disarm objections before the buyer bounces.",
        },
      };
    }

    if (operatingMode === "intern") {
      return {
        ...base,
        mentorNotes: {
          persona: "Giving your persona an archetype makes copywriting decisions instant across your whole team.",
          psychologicalProfile: "Listen closely to customer reviews to capture exact internal-monologue phrasing.",
          conversionBlockers: "Every bullet here should become a dedicated FAQ or objection-handling video.",
          digitalJourney: "Match your video format to where they actually discover solutions.",
          marketingAngle: "Connect the #1 pain directly to the #1 measurable outcome.",
        },
      };
    }
    return base;
  }

  if (mode === "script") {
    const points =
      script.points || "One click storefront audit, Instant image compression, Higher Google visibility";
    const styleLabel = script.style || "Direct Response";
    const storyboard = [
      {
        shot: "Shot 1: The Scroll Stopper",
        timing: "0 to 3s",
        visual: `Tight screen capture of a sluggish storefront speed score flipping into a clean 95+ green gauge for ${primaryProduct}.`,
        audio: cleanSpokenDialogue(
          `Most Shopify stores lose half their ad clicks before the hero image even finishes loading. Here is the sixty second fix.`
        ),
        onScreenText: cleanSpokenDialogue(`Stop losing half your ad clicks`),
        ...(operatingMode === "intern"
          ? { mentorNote: "Open with a visual pattern interrupt and a concrete loss statement." }
          : {}),
      },
      {
        shot: "Shot 2: Problem Agitation",
        timing: "4 to 10s",
        visual: `Split view showing bloated unoptimized media vs clean compressed assets inside ${brandContext}.`,
        audio: cleanSpokenDialogue(
          `Every extra second of mobile load delay quietly drains checkout trust and pushes your rankings down.`
        ),
        onScreenText: cleanSpokenDialogue(`Slow mobile speed drains trust`),
        ...(operatingMode === "intern"
          ? { mentorNote: "Agitate the cost of ignoring the problem before pitching the tool." }
          : {}),
      },
      {
        shot: "Shot 3: Proof & Solution",
        timing: "11 to 24s",
        visual: `Live walkthrough of ${primaryProduct} executing ${points} in a ${styleLabel} cadence.`,
        audio: cleanSpokenDialogue(
          `Inside ${primaryProduct}, activate ${points} in one pass so search engines and shoppers see instant clarity.`
        ),
        onScreenText: cleanSpokenDialogue(`One workflow for speed and clarity`),
        ...(operatingMode === "intern"
          ? { mentorNote: "Show the product in action rather than talking over static slides." }
          : {}),
      },
      {
        shot: "Shot 4: Direct Call to Action",
        timing: "25 to 32s",
        visual: `Bold Amber & Cyan end card showing before and after conversion lift plus action prompt.`,
        audio: cleanSpokenDialogue(
          `Run your store diagnostic right now and lock in ${primaryCta}.`
        ),
        onScreenText: cleanSpokenDialogue(primaryCta),
        ...(operatingMode === "intern"
          ? { mentorNote: "Keep the final CTA singular and unmistakable." }
          : {}),
      },
    ];

    const base = {
      conceptTitle: `${primaryProduct}: The 30-Second ${styleLabel} Conversion Fix`,
      psychologicalDriver: `Loss aversion paired with immediate visual proof tailored for ${primaryAudience}.`,
      storyboard,
    };

    if (operatingMode === "teaching") {
      return {
        ...base,
        deconstruction: {
          hook: "Shot 1 creates urgency by quantifying silent traffic loss in the first 3 seconds.",
          problem: "Shot 2 connects technical friction directly to lost checkout revenue.",
          solution: "Shot 3 demonstrates a fast, repeatable workflow instead of abstract claims.",
          cta: "Shot 4 closes with one clear next step so viewers convert immediately.",
        },
      };
    }

    if (operatingMode === "intern") {
      return {
        ...base,
        mentorNotes: {
          psychologicalDriver: "Anchor every short-form script on one core emotional driver.",
          storyboard: "Pair spoken voiceover with crisp, legible on-screen text for sound-off scrollers.",
        },
      };
    }
    return base;
  }

  if (mode === "campaign") {
    const channels = campaign.channels.length ? campaign.channels : ["YouTube", "TikTok", "Email"];
    const kpis = campaign.kpis.length
      ? campaign.kpis
      : ["Click-Through Rate (CTR)", "Conversion Rate", "Return on Ad Spend (ROAS)"];
    const duration = campaign.duration || "4 Weeks";

    const base = {
      campaignName: `${brandContext} Velocity Sprint (${duration})`,
      northStarMetric: `${kpis[0]} -> Lift qualified pipeline conversions by +25% across ${channels.join(", ")}`,
      phasedRollout: [
        {
          phaseName: "Phase 1: Hook & Audit Discovery",
          duration: "Week 1",
          objective: "Validate top 3 pain-point video hooks across organic & retargeting feeds.",
          tactics: `Ship 3 short-form diagnostic clips on ${channels[0]} and capture baseline ${kpis[0]}.`,
        },
        {
          phaseName: "Phase 2: Proof & Deep Dive",
          duration: "Weeks 2 to 3",
          objective: "Scale winning creative angles with merchant case studies and walkthroughs.",
          tactics: `Publish full tutorial sequence across ${channels.join(" & ")} linked to a dedicated audit checklist.`,
        },
        {
          phaseName: "Phase 3: Conversion Acceleration",
          duration: "Week 4",
          objective: "Convert high-intent viewers with urgency offers and objection teardown.",
          tactics: `Retarget 50%+ video viewers with ${primaryCta} and monitor ${kpis.join(", ")}.`,
        },
      ],
      budgetAllocation: `Budget Tier (${campaign.budget || "Medium"}): 50% top-of-funnel hook testing, 30% mid-funnel tutorial proof, 20% bottom-of-funnel retargeting & email capture.`,
      performanceDashboard: {
        topOfFunnel: ["3-Second Thumbstop Rate", "Video Hook Retention", "Organic Impressions"],
        middleOfFunnel: ["Click-Through Rate (CTR)", "Audit Tool Starts", "Watch Time %"],
        bottomOfFunnel: kpis,
      },
      successFactor: `Rapid weekly iteration: kill underperforming hooks after 72 hours and double down on top CTR winners.`,
    };

    if (operatingMode === "teaching") {
      return {
        ...base,
        strategySession: {
          marketingFunnel:
            "Top-of-funnel hooks earn attention, mid-funnel tutorials build authority, and bottom-of-funnel offers capture revenue.",
          phasedRolloutPower:
            "Phased rollouts protect budget by validating messaging in Week 1 before scaling ad spend.",
        },
      };
    }

    if (operatingMode === "intern") {
      return {
        ...base,
        failurePoint: "Scaling ad spend in Phase 2 before Phase 1 proves at least 2% CTR on organic hooks.",
        mentorNotes: {
          northStarMetric: "One primary metric keeps every channel owner pulling in the same direction.",
          phasedRollout: "Sequence creative testing before conversion scaling.",
          budgetAllocation: "Reserve retargeting budget specifically for engaged video viewers.",
          performanceDashboard: "Separate leading indicators (CTR) from lagging indicators (ROAS).",
          failurePoint: "Check leading metrics daily during Week 1 so budget is never wasted.",
        },
      };
    }
    return base;
  }

  if (mode === "email") {
    const offer = email.offer || "Free 14-day Pro audit + instant speed checklist";
    const toneList = email.tone.length ? email.tone.join(", ") : "Helpful, Direct";
    const emails = [
      {
        purpose: "Email 1: Pattern Interrupt & Quick Win",
        subject: `The silent speed leak costing ${brandContext} stores sales`,
        body: cleanSpokenDialogue(
          `Hi there, most merchants spend hours tweaking ad bids while slow mobile product pages quietly leak conversions. Today we put together a two minute checklist for ${primaryProduct} so you can unlock ${offer}. Run your first check and see your top three quick wins immediately.`
        ),
        ...(operatingMode === "intern"
          ? { mentorNote: "Deliver immediate value in Email 1 before asking for a hard commitment." }
          : {}),
      },
      {
        purpose: "Email 2: Social Proof & Walkthrough",
        subject: `How one store lifted organic traffic using ${primaryProduct}`,
        body: cleanSpokenDialogue(
          `Yesterday we shared the quick speed checklist. Today look at what happens when ${primaryAudience} combine clean image optimization with structured metadata in a ${toneList} workflow. Watch the three step walkthrough and claim ${offer} whenever you are ready.`
        ),
        ...(operatingMode === "intern"
          ? { mentorNote: "Pair proof with a clear, low-friction next step." }
          : {}),
      },
      {
        purpose: "Email 3: Direct Conversion & Urgency",
        subject: `Ready to lock in ${offer}?`,
        body: cleanSpokenDialogue(
          `Quick reminder that ${offer} for ${primaryProduct} is open right now. If turning casual visitors into loyal buyers is on your roadmap this month, ${primaryCta} takes under three minutes to launch.`
        ),
        ...(operatingMode === "intern"
          ? { mentorNote: "Keep the closing email short, confident, and focused on one action." }
          : {}),
      },
    ];

    const base = { emails };
    if (operatingMode === "teaching") {
      return {
        ...base,
        masterclass: {
          email1Strategy: "Open a curiosity loop around a costly problem and offer an instant quick win.",
          email2Strategy: "Reinforce credibility with a concrete workflow and merchant proof.",
          email3Strategy: "Remove hesitation with a clean, single-CTA deadline.",
        },
      };
    }
    return base;
  }

  // brandGuide
  const values = brandGuide.values.length
    ? brandGuide.values
    : ["Speed", "Transparency", "Craftsmanship", "Merchant Empathy"];
  const competitors = brandGuide.competitors.length
    ? brandGuide.competitors
    : ["Legacy SEO Suites", "Manual Agencies"];

  const base = {
    foundation: brandGuide.mission || `Empower ${brandContext} builders to turn technical clarity into compounding organic revenue.`,
    archetype: "The Sage & The Builder — authoritative engineering rigor delivered in plain, actionable language.",
    voiceGuidelines: {
      weAre: ["Direct", "Evidence-led", "Respectful of merchant time", ...values.slice(0, 2)],
      weAreNot: ["Hype-driven", "Jargon-heavy", "Vague or bloated"],
    },
    messagingPillars: [
      `Zero-bloat speed and technical precision`,
      `Actionable growth workflows over vanity metrics`,
      `Built specifically to outperform ${competitors.join(" and ")}`,
    ],
    positioningStatement: `For ${primaryAudience} tired of slow, fragmented tools, ${primaryProduct} is the streamlined growth engine that delivers ${primaryUsp}.`,
    visualKeywords: ["Midnight Obsidian", "Amber Signal", "Telemetry Cyan", "Crisp Grid", "High Contrast"],
  };

  if (operatingMode === "teaching") {
    return {
      ...base,
      brandBuilding101: {
        whatIsArchetype:
          "A Brand Archetype gives writers and video editors an instant personality compass so every channel sounds unified.",
        whyPillarsMatter:
          "Messaging Pillars keep campaigns focused on 3 repeatable truths instead of scattering attention.",
      },
    };
  }

  if (operatingMode === "intern") {
    return {
      ...base,
      mentorNotes: {
        foundation: "Your mission aligns product engineering with customer transformation.",
        archetype: "Combining two complementary archetypes prevents your brand voice from feeling one-dimensional.",
        voiceGuidelines: "'We Are Not' rules are just as important as 'We Are' rules when onboarding new creators.",
        messagingPillars: "Every YouTube video, email, and landing page should map back to one of these pillars.",
        positioningStatement: "Use this exact sentence as the north star for ad copy reviews.",
        visualKeywords: "Hand these directly to thumbnail designers and storyboard artists.",
      },
    };
  }
  return base;
}

export const generate = async (
  mode: Mode,
  fullFormState: FormState,
  operatingMode: OperatingMode,
  activePreset: string,
  onStatusUpdate: (status: string) => void
): Promise<any> => {
  const ai = getGenAIClient();
  const data = fullFormState[mode];

  onStatusUpdate('Analyzing strategic inputs...');
  await new Promise((resolve) => setTimeout(resolve, 180));

  if (!ai) {
    onStatusUpdate('Running Demo Sandbox Strategy Engine...');
    await new Promise((resolve) => setTimeout(resolve, 260));
    return sanitizeStoryboardAudio(
      buildDemoStrategyOutput(mode, fullFormState, operatingMode, activePreset)
    );
  }

  const getTemplateSet = () => {
    switch (operatingMode) {
      case 'intern':
        return INTERN_PROMPT_TEMPLATES;
      case 'teaching':
        return TEACHING_PROMPT_TEMPLATES;
      case 'customer':
      default:
        return CUSTOMER_PROMPT_TEMPLATES;
    }
  };

  const templateSet = getTemplateSet();
  let template = templateSet[mode];

  onStatusUpdate('Preparing the creative prompt...');
  await new Promise((resolve) => setTimeout(resolve, 180));

  const presetContext = `# CONTEXT: The user is working within the '${activePreset}' preset. All strategies, examples, and language must be specifically tailored for this context. Do NOT mention the preset name in your response. For any spoken audio or voiceover dialogue, never use hyphens, en-dashes, or em-dashes.\n\n`;
  template = presetContext + template;

  if (mode === 'brandGuide') {
    const allData = {
      ...data,
      brief: fullFormState.brief,
      persona: fullFormState.persona,
    };
    Object.keys(allData).forEach((key) => {
      const sectionData = allData[key as keyof typeof allData];
      if (typeof sectionData === 'string' || Array.isArray(sectionData)) {
        const value = Array.isArray(sectionData) ? sectionData.join(', ') : sectionData;
        template = template.replace(new RegExp(`{${key}}`, 'g'), value || 'Not provided');
      } else if (typeof sectionData === 'object' && sectionData !== null) {
        Object.keys(sectionData).forEach((subKey) => {
          const placeholder = `${key}.${subKey}`;
          const value = (sectionData as any)[subKey];
          const processedValue = Array.isArray(value) ? value.join(', ') : value;
          template = template.replace(new RegExp(`{${placeholder}}`, 'g'), processedValue || 'Not provided');
        });
      }
    });
  } else {
    Object.keys(data).forEach((key) => {
      const value = Array.isArray((data as any)[key]) ? (data as any)[key].join(', ') : (data as any)[key];
      template = template.replace(new RegExp(`{${key}}`, 'g'), value || 'Not provided');
    });
  }

  const personaMap: Record<OperatingMode, string> = {
    customer: 'CMO & Creative Director',
    teaching: 'Marketing Professor',
    intern: 'Senior Strategist & Mentor',
    ecosystem: 'AI',
  };
  onStatusUpdate(`Consulting with Gemini ${personaMap[operatingMode]}...`);

  try {
    const schema = (SCHEMAS as any)[mode][operatingMode === 'ecosystem' ? 'customer' : operatingMode];
    const response: GenerateContentResponse = await enqueueRequest(() =>
      ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: template,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      })
    );

    onStatusUpdate('Finalizing strategy dossier...');
    return sanitizeStoryboardAudio(JSON.parse(response.text || '{}'));
  } catch (error) {
    console.warn('Gemini BYOK generation failed, falling back to Demo Sandbox:', error);
    notifyFallback('Gemini BYOK request could not complete (check key or quota). Switched to Demo Sandbox output.');
    return sanitizeStoryboardAudio(
      buildDemoStrategyOutput(mode, fullFormState, operatingMode, activePreset)
    );
  }
};

const FIELD_SUGGESTION_PROMPTS = {
  brief: {
    goal: `Generate a single, sales-focused marketing GOAL for a Shopify store. Sentence format. Example: "Sell out our new limited-edition sneaker drop within 48 hours."`,
    audience: `Describe a specific TARGET CUSTOMER segment for a Shopify store. Short phrase. Example: "Tech-savvy urban commuters aged 25-40."`,
    message: `Write a compelling UNIQUE SELLING PROPOSITION (USP) for a product. Sentence format. Example: "The only backpack with a built-in solar charger and anti-theft locks."`,
    cta: `Write a clear and urgent CALL TO ACTION (CTA) for an e-commerce product page. Short phrase. Example: "Get 50% Off - Shop Today Only!"`
  },
  persona: {
    product: `Generate a single, clear description of a trendy Shopify store PRODUCT. Sentence format. Example: "A customizable weekly planner for busy female entrepreneurs."`,
    customer: `Describe an IDEAL BUYER for a product in a few keywords. Example: "Minimalist, organized, ambitious, female professional."`,
    benefits: `Based on the product "{product}" and the ideal buyer described as "{customer}", generate 3-4 KEY PRODUCT BENEFITS. These should be short, compelling phrases. Output as a simple comma-separated list. Example: Saves time, Reduces waste, Keeps drinks hot for hours`,
    painPoints: `Based on the product "{product}" and the ideal buyer described as "{customer}", generate 3-4 CUSTOMER PAIN POINTS that the product solves. These should be short, relatable problems. Output as a simple comma-separated list. Example: My coffee gets cold too fast, I hate creating plastic waste, Disposable cups always leak`
  },
  script: {
    product: `Generate a compelling PRODUCT name for a Shopify store that solves a common problem. Short phrase. Example: "The 'One-Zip' travel packing cube."`,
    points: `List 2-3 key talking points for a short video ad. Focus on benefits. Example: "Effortless one-second setup. Fits in any carry-on. Lifetime guarantee."`
  },
  campaign: {
    objective: `Generate a single, revenue-driving campaign OBJECTIVE for a Shopify store. Sentence format. Example: "Increase average order value by 25% with a 'bundle and save' offer."`,
    duration: `Suggest a realistic DURATION for a digital marketing campaign. Short phrase. Example: "3 weeks", "The month of November"`
  },
  email: {
    product: `Generate a compelling PRODUCT name and a one-sentence description for a Shopify store. Example: "The 'Oasis' smart planter - effortlessly keep your plants alive."`,
    offer: `Generate a compelling INCENTIVE for an email campaign. Short phrase. Example: "A secret 20% discount just for subscribers."`
  },
  brandGuide: {
    mission: `Generate a single, inspiring brand MISSION statement for a modern Shopify store. Sentence format. Example: "To empower creators with beautifully simple tools for their craft."`,
    values: `Generate 3-4 core BRAND VALUES for a direct-to-consumer e-commerce brand. Output as a simple comma-separated list. Example: Simplicity, Sustainability, Craftsmanship, Community`,
    competitors: `List 2-3 fictional but realistic COMPETITORS for a Shopify store. Output as a simple comma-separated list. Example: Everlane, Cuyana, Away Luggage`,
    differentiation: `Based on the brand mission "{mission}" and competitors "{competitors}", generate a concise statement (1-2 sentences) about how this brand is DIFFERENT. Focus on a key market advantage. Example: "Unlike our competitors who focus on fast fashion, we prioritize timeless design and sustainable, ethically-sourced materials."`
  }
};

const DEMO_FIELD_SUGGESTIONS: Record<Mode, Record<string, string>> = {
  brief: {
    goal: 'Increase Shopify organic product conversions by 25% over the next 30 days.',
    audience: 'Growth-minded Shopify DTC founders generating $20K to $200K monthly.',
    message: 'Automated image compression, JSON-LD schema, and speed fixes in one lightweight app.',
    cta: 'Run your free storefront SEO audit today',
  },
  persona: {
    product: 'Avada SEO Image Optimizer & AI Growth Suite for Shopify storefronts.',
    customer: 'Efficiency-driven, ROI-focused DTC brand operator.',
    benefits: 'Faster mobile load speed, Higher Google rich-snippet clicks, Automated ALT text',
    painPoints: 'Slow product pages killing ad ROAS, Missing metadata across 500+ SKUs, Confusing SEO audits',
  },
  script: {
    product: 'Avada SEO Speed & Image Suite',
    points: 'Instant WebP compression, One-click schema markup, 95+ Core Web Vitals score',
  },
  campaign: {
    objective: 'Lift organic search checkout revenue by 30% ahead of peak seasonal traffic.',
    duration: '4 weeks',
  },
  email: {
    product: 'SEO On: AI Blog & LLMs.txt Growth Suite',
    offer: '14-day Pro audit + custom keyword cluster pack',
  },
  brandGuide: {
    mission: 'To give independent e-commerce teams enterprise-grade speed and search clarity without agency bloat.',
    values: 'Speed, Transparency, Measurable ROI, Craftsmanship',
    competitors: 'Generic SEO Plugins, Manual Freelance Audits',
    differentiation: 'Unlike bloated multi-app stacks that slow storefronts down, we pair sub-second speed optimization with AI search readiness.',
  },
};

const DEMO_AUTO_FORMS: Record<Mode, Partial<FormState[Mode]>> = {
  brief: {
    goal: 'Drive 300+ qualified Shopify Plus trial installs during the 30-day Q4 speed sprint.',
    audience: 'Scaling DTC fashion and home-goods Shopify merchants spending $5K+/mo on Meta & TikTok ads.',
    message: 'Cut mobile page load time by 42% and capture AI search traffic with automated LLMs.txt & image optimization.',
    cta: 'Launch your free 5-minute store speed audit now',
    tone: ['Authoritative', 'Friendly', 'Playful'],
  },
  persona: {
    product: 'Avada SEO Image Optimizer + AI Blog Suite',
    customer: 'Pragmatic, data-driven DTC e-commerce founder',
    benefits: ['40% faster mobile LCP', 'Automated bulk ALT text', 'AI search engine citation readiness'],
    painPoints: ['High ad bounce rates from heavy product photos', 'Zero time to write weekly SEO blogs', 'Dropping organic rankings after theme edits'],
  },
  script: {
    product: 'Avada SEO Image Optimizer',
    style: 'Direct Response (Problem/Agitate/Solve)',
    points: 'Instant WebP compression without quality loss, Automated JSON-LD rich snippets, Built-in broken link fixer',
  },
  campaign: {
    objective: 'Increase organic trial-to-paid conversion rate by 22% via educational YouTube & TikTok sprints.',
    channels: ['YouTube', 'TikTok', 'Email'],
    duration: '4 weeks',
    budget: 'Medium',
    kpis: ['Click-Through Rate (CTR)', 'Conversion Rate', 'Return on Ad Spend (ROAS)', 'Customer Acquisition Cost (CAC)'],
  },
  email: {
    type: 'Welcome Series (for new subscribers)',
    product: 'SEO On: AI Blog Post Builder',
    offer: 'Free 10-article SEO cluster blueprint + 14-day Pro trial',
    tone: ['Helpful', 'Educational', 'Urgent'],
  },
  brandGuide: {
    mission: 'Empower independent Shopify merchants to win organic and AI search without hiring expensive agencies.',
    values: ['Velocity', 'Clarity', 'Merchant-First Engineering', 'Proof Over Hype'],
    competitors: ['Manual SEO Agencies', 'Heavy Legacy Storefront Plugins'],
    differentiation: 'We combine Core Web Vitals performance tuning with next-gen AI search (AEO/LLMs.txt) in one unified workflow.',
  },
};

type GenerateFieldSuggestionArgs = {
    [K in Mode]: [mode: K, field: keyof FormState[K], context?: Partial<FormState[K]>]
}[Mode]

export const generateFieldSuggestion = async (
  ...[mode, field, context]: GenerateFieldSuggestionArgs
): Promise<string> => {
  const ai = getGenAIClient();
  if (!ai) {
    return (DEMO_FIELD_SUGGESTIONS[mode] as any)?.[field as string] || 'Actionable e-commerce growth focus';
  }

  let prompt = (FIELD_SUGGESTION_PROMPTS[mode] as any)?.[field as string];
  if (!prompt) {
    return (DEMO_FIELD_SUGGESTIONS[mode] as any)?.[field as string] || 'Actionable e-commerce growth focus';
  }

  if (context) {
    Object.keys(context).forEach(key => {
      const value = (context as any)[key] || `[${key} not provided]`;
      const placeholder = new RegExp(`{${key}}`, 'g');
      prompt = prompt.replace(placeholder, Array.isArray(value) ? value.join(', ') : value);
    });
  }

  try {
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    }));
    return (response.text || '').trim().replace(/^"|"$/g, '');
  } catch (error) {
    console.warn("Field suggestion BYOK failed, using Demo Sandbox suggestion:", error);
    notifyFallback('Field suggestion fell back to Demo Sandbox mode.');
    return (DEMO_FIELD_SUGGESTIONS[mode] as any)?.[field as string] || 'Actionable e-commerce growth focus';
  }
};


const AUTO_GENERATE_SCHEMAS = {
  brief: {
    type: Type.OBJECT,
    properties: {
      goal: { type: Type.STRING },
      audience: { type: Type.STRING },
      message: { type: Type.STRING },
      cta: { type: Type.STRING },
      tone: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          enum: ["Playful", "Authoritative", "Exclusive", "Friendly", "Professional", "Witty", "Inspirational", "Sarcastic", "Luxurious", "Minimalist"]
        },
        description: "Select 2-4 relevant tones for the brand voice."
      },
    }
  },
  persona: {
    type: Type.OBJECT,
    properties: {
      product: { type: Type.STRING },
      customer: { type: Type.STRING },
      benefits: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List 3-5 key product benefits."
      },
      painPoints: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List 3-5 customer pain points the product solves."
      },
    }
  },
  script: {
    type: Type.OBJECT,
    properties: {
      product: { type: Type.STRING },
      style: {
        type: Type.STRING,
        enum: [
          "Direct Response (Problem/Agitate/Solve)",
          "UGC-Style Testimonial",
          "Viral Trend / \"TikTok Made Me Buy It\"",
          "Satisfying Product Demo (ASMR-style)",
          "Founder Story / Brand Mission",
          "Quick Product Hack / How-To",
          "Unboxing & First Impression",
        ]
      },
      points: { type: Type.STRING },
    }
  },
  campaign: {
    type: Type.OBJECT,
    properties: {
      objective: { type: Type.STRING },
      channels: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          enum: ["TikTok", "Instagram", "Email", "YouTube", "Pinterest", "Facebook Ads"]
        },
        description: "Select 2-3 relevant marketing channels."
      },
      duration: { type: Type.STRING },
      budget: {
        type: Type.STRING,
        enum: ["Low", "Medium", "High"]
      },
      kpis: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          enum: [
            "Return on Ad Spend (ROAS)", "Conversion Rate", "Customer Acquisition Cost (CAC)",
            "Average Order Value (AOV)", "Customer Lifetime Value (LTV)", "Click-Through Rate (CTR)",
            "Add to Cart Rate", "Checkout Completion Rate"
          ]
        },
        description: "Select 3-4 relevant KPIs to track."
      },
    }
  },
  email: {
    type: Type.OBJECT,
    properties: {
      type: {
        type: Type.STRING,
        enum: [
          "Welcome Series (for new subscribers)",
          "Abandoned Cart Drip (to recover sales)",
          "Post-Purchase Follow-up (for reviews & repeat business)",
          "Win-Back Campaign (for lapsed customers)",
          "New Product Launch Announcement",
          "Promotional / Flash Sale",
          "Browse Abandonment (for non-cart viewers)"
        ]
      },
      product: { type: Type.STRING },
      offer: { type: Type.STRING },
      tone: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          enum: ["Helpful", "Inspirational", "Educational", "Promotional", "Urgent", "Friendly", "Exclusive"]
        },
        description: "Select 2-3 relevant tones for the email."
      },
    }
  },
  brandGuide: {
    type: Type.OBJECT,
    properties: {
      mission: { type: Type.STRING },
      values: { type: Type.ARRAY, items: { type: Type.STRING } },
      competitors: { type: Type.ARRAY, items: { type: Type.STRING } },
      differentiation: { type: Type.STRING },
    }
  },
};


export const generateAllSuggestions = async (mode: Mode): Promise<Partial<FormState[Mode]>> => {
  const ai = getGenAIClient();
  if (!ai) {
    return DEMO_AUTO_FORMS[mode];
  }

  const productIdeaPrompt = `Invent a fictional, trendy, and specific product that could be sold on Shopify. Provide only the product name and a very brief, one-sentence description.`;

  try {
    const productIdeaResponse: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: productIdeaPrompt,
    }));
    const newProductIdea = (productIdeaResponse.text || '').trim() || 'PulseFlow Smart Storefront Kit';

    const prompt = `Generate a complete, filled-out example for a marketing ${mode} for the following Shopify product: "${newProductIdea}". Provide concise, creative, and compelling content for each field.`;

    const schema = (AUTO_GENERATE_SCHEMAS as any)[mode];
    if (!schema) {
      return DEMO_AUTO_FORMS[mode];
    }

    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.warn("Auto-generate BYOK failed, using Demo Sandbox draft:", error);
    notifyFallback('Auto-fill used Demo Sandbox preset after BYOK error.');
    return DEMO_AUTO_FORMS[mode];
  }
};

function extractDemoInfoFromScript(scriptContent: string): Record<string, string> {
  const lines = scriptContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstSentence = lines[0] || 'Shopify Growth Product';
  const snippet = lines.slice(0, 3).join(' ').slice(0, 180);
  return {
    product: firstSentence.slice(0, 80),
    goal: 'Convert high-intent video viewers into storefront trial signups',
    audience: 'E-commerce merchants and growth marketers seeking faster store ROI',
    message: snippet || 'Actionable storefront optimization with immediate measurable impact',
    customer: 'Pragmatic DTC operator looking for fast, proven workflows',
  };
}

export const extractInfoFromScript = async (scriptContent: string): Promise<any> => {
  const ai = getGenAIClient();
  if (!ai) {
    return extractDemoInfoFromScript(scriptContent);
  }

  const prompt = `
    Analyze the following video script from a marketing perspective. Your goal is to extract information that would be useful for a Shopify merchant.
    
    SCRIPT:
    ---
    ${scriptContent}
    ---

    Based on the script, provide your best guess for the following fields. Focus on the commercial aspects. If a field is not clear, leave it blank.
  `;
  try {
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            product: { type: Type.STRING, description: 'The specific product being sold in the script.' },
            goal: { type: Type.STRING, description: 'The primary sales goal of the script.' },
            audience: { type: Type.STRING, description: 'The target customer for this product.' },
            message: { type: Type.STRING, description: 'The core value proposition or unique selling point mentioned.' },
            customer: { type: Type.STRING, description: 'A brief description of the ideal customer based on the script.' },
          }
        },
      },
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.warn("Script extraction BYOK failed, using Demo Sandbox parser:", error);
    notifyFallback('Script extraction used Demo Sandbox parser after BYOK error.');
    return extractDemoInfoFromScript(scriptContent);
  }
};

function buildDemoExplainResult(query: string): { text: string; sources: any[] } {
  const normalized = query.trim().toLowerCase();
  const matchedEntry = Object.entries(glossary).find(([term]) =>
    normalized.includes(term.toLowerCase()) || term.toLowerCase().includes(normalized)
  );

  if (matchedEntry) {
    const [term, details] = matchedEntry;
    return {
      text: `${term}: ${details.definition}\n\nPractical Application: Pair ${term} with a clear weekly baseline inside Content Compass before sending your brief downstream to Video Ideation.`,
      sources: [],
    };
  }

  return {
    text: `Strategic Briefing on "${query.trim()}":\n\nIn performance e-commerce, "${query.trim()}" directly influences how effectively cold traffic converts into measurable revenue. Define a single baseline metric, test two contrasting hooks in Week 1, and align your CTA with the buyer's immediate pain point.`,
    sources: [],
  };
}

export const explainText = async (query: string): Promise<{ text: string; sources: any[] }> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoExplainResult(query);
  }

  const prompt = `As a world-class expert researcher, provide a clear and concise explanation for the following query, tailored for a marketing professional. Define key terms, provide context, and use examples where helpful.\n\nQUERY:\n"${query}"`;

  try {
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: prompt,
       config: {
         tools: [{googleSearch: {}}],
       },
    }));

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks.filter(chunk =>
      chunk.web && chunk.web.uri && chunk.web.title
    );

    return { text: response.text || '', sources };
  } catch (error) {
    console.warn("Explain text BYOK failed, using Demo Sandbox glossary:", error);
    notifyFallback('Quick Research used Demo Sandbox glossary after BYOK error.');
    return buildDemoExplainResult(query);
  }
};

const DEMO_KPI_DICTIONARY: Record<string, string> = {
  roas: 'Return on Ad Spend (ROAS) measures gross revenue generated per dollar spent on paid advertising.',
  ctr: 'Click-Through Rate (CTR) tracks the percentage of viewers who click your link or thumbnail after seeing an impression.',
  aov: 'Average Order Value (AOV) measures the average total dollar value of each completed checkout order.',
  cac: 'Customer Acquisition Cost (CAC) calculates total sales and marketing spend required to acquire one new paying customer.',
  ltv: 'Customer Lifetime Value (LTV) estimates the total net revenue a single customer generates over their entire relationship with your brand.',
  cvr: 'Conversion Rate (CVR) measures the percentage of store visitors who complete a target purchase or signup action.',
};

function buildDemoKpiDefinition(kpiName: string): { definition: string; isMarketingKpi: boolean } {
  const clean = kpiName.trim();
  const lower = clean.toLowerCase();
  for (const [key, def] of Object.entries(DEMO_KPI_DICTIONARY)) {
    if (lower.includes(key)) {
      return { definition: def, isMarketingKpi: true };
    }
  }
  const glossaryHit = Object.entries(glossary).find(([term]) =>
    lower.includes(term.toLowerCase())
  );
  if (glossaryHit) {
    return { definition: glossaryHit[1].definition, isMarketingKpi: true };
  }
  return {
    definition: `${clean} can be tracked as a custom campaign performance indicator measuring funnel efficiency and conversion momentum.`,
    isMarketingKpi: true,
  };
}

export const getKpiDefinition = async (kpiName: string): Promise<{ definition: string; isMarketingKpi: boolean; }> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoKpiDefinition(kpiName);
  }

  const prompt = `
# ROLE: Senior Marketing Analyst & Dictionary Editor
# TASK:
Analyze the provided term.
1. Determine if it is a recognized and relevant Key Performance Indicator (KPI) in digital marketing, e-commerce, or business growth.
2. Provide a concise, clear definition suitable for a marketing professional.
Generate a JSON object that strictly adheres to the provided schema.

# TERM: "${kpiName}"
  `;
  try {
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            definition: { type: Type.STRING },
            isMarketingKpi: { type: Type.BOOLEAN }
          }
        },
      },
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.warn("KPI definition BYOK failed, using Demo Sandbox dictionary:", error);
    return buildDemoKpiDefinition(kpiName);
  }
};

export const generateAssistantReply = async (
  userMessage: string,
  systemInstruction: string
): Promise<string> => {
  const ai = getGenAIClient();
  if (!ai) {
    const q = userMessage.toLowerCase();
    if (q.includes('workflow') || q.includes('order')) {
      return `**Recommended Pipeline A Flow:**\n1. Start in **1. Sales Brief** to lock your goal, audience, USP, and CTA.\n2. Refine **2. Buyer Persona** and **3. Growth Campaign**.\n3. Click **Send to Shopify Growth Video Idea Gen** in the top Ecosystem Bar to carry your strategy brief directly into Step 2.`;
    }
    if (q.includes('mode')) {
      return `**Operating Modes:**\n- **Customer:** Clean executive deliverables ready for stakeholders.\n- **Teaching:** Highlights marketing terms with interactive definitions.\n- **Intern:** Adds senior strategist Mentor Notes explaining the why behind every block.`;
    }
    if (q.includes('export') || q.includes('pdf') || q.includes('markdown')) {
      return `Once you generate any section, use the **Markdown** or **PDF** buttons at the top of the Intelligence Dossier—or click **Export .mission.json** in the Ecosystem Bar to move your full cartridge to Step 2.`;
    }
    return `**Content Compass Assistant (Demo Mode):**\n- Fill the primary field in any tab or click **Auto Fill** to populate a complete draft.\n- Open **[P] Sandbox** anytime to load sample missions or verify handoff payloads.\n- Connect your own Gemini key in **Demo Sandbox / BYOK** whenever you want live AI generation.`;
  }

  try {
    const response: GenerateContentResponse = await enqueueRequest(() =>
      ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userMessage,
        config: { systemInstruction },
      })
    );
    return response.text || 'I generated an empty response. Please try asking in another way.';
  } catch (error) {
    console.warn("Assistant BYOK failed, falling back to Demo reply:", error);
    notifyFallback('App Assistant switched to Demo Sandbox reply after BYOK error.');
    return `**Content Compass Assistant (Demo Fallback):**\nYour live Gemini request hit an error or quota limit. You can keep building your Brief, Persona, Campaign, Script, Email Sequence, or Brand Guide in Demo Sandbox mode and export directly to Step 2.`;
  }
};