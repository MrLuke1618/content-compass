import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { OperatingMode } from "../App";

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


const getAi = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const generate = async (
  mode: Mode, 
  fullFormState: FormState, 
  operatingMode: OperatingMode,
  activePreset: string,
  onStatusUpdate: (status: string) => void
): Promise<any> => {
  const ai = getAi();
  const data = fullFormState[mode];
  
  onStatusUpdate('Analyzing your inputs...');
  await new Promise(resolve => setTimeout(resolve, 300));
  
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
  await new Promise(resolve => setTimeout(resolve, 400));
  
  // Inject the active preset context into the template
  const presetContext = `# CONTEXT: The user is working within the '${activePreset}' preset. All strategies, examples, and language must be specifically tailored for this context (e.g., e-commerce for Shopify, lead generation for B2B SaaS, etc.). Do NOT mention the preset name in your response.\n\n`;
  template = presetContext + template;

  if (mode === 'brandGuide') {
    // Special handling for brandGuide to pull from other modes
    const allData = {
      ...data, // brandGuide's own form data
      brief: fullFormState.brief,
      persona: fullFormState.persona,
    };
    Object.keys(allData).forEach(key => {
      const sectionData = allData[key as keyof typeof allData];
      if (typeof sectionData === 'string' || Array.isArray(sectionData)) {
        const value = Array.isArray(sectionData) ? sectionData.join(', ') : sectionData;
        template = template.replace(new RegExp(`{${key}}`, 'g'), value || 'Not provided');
      } else if (typeof sectionData === 'object' && sectionData !== null) {
        Object.keys(sectionData).forEach(subKey => {
          const placeholder = `${key}.${subKey}`;
          const value = (sectionData as any)[subKey];
          const processedValue = Array.isArray(value) ? value.join(', ') : value;
          template = template.replace(new RegExp(`{${placeholder}}`, 'g'), processedValue || 'Not provided');
        });
      }
    });
  } else {
    Object.keys(data).forEach(key => {
      const value = Array.isArray((data as any)[key]) ? (data as any)[key].join(', ') : (data as any)[key];
      template = template.replace(new RegExp(`{${key}}`, 'g'), value || 'Not provided');
    });
  }
  
  const personaMap: Record<OperatingMode, string> = {
    customer: "CMO & Creative Director",
    teaching: "Marketing Professor",
    intern: "Senior Strategist & Mentor",
    ecosystem: "AI"
  };
  onStatusUpdate(`Consulting with the AI ${personaMap[operatingMode]}...`);
  await new Promise(resolve => setTimeout(resolve, 500));

  try {
    const schema = (SCHEMAS as any)[mode][operatingMode];
    // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: template,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    }));
    
    onStatusUpdate('Finalizing the output...');
    await new Promise(resolve => setTimeout(resolve, 200));

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating content:", error);
    throw new Error(`Failed to generate ${mode} from Gemini API.`);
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

// FIX: Made `generateFieldSuggestion` generic (`<M extends Mode>`) to correctly correlate the `mode`, `field`, and `context` types. This change resolves a critical TypeScript error by ensuring that the `field` and `context` parameters are always valid for the given `mode`, thus improving type safety throughout the suggestion generation feature.
export const generateFieldSuggestion = async <M extends Mode>(
  mode: M,
  field: keyof FormState[M],
  context: Partial<FormState[M]> = {}
): Promise<string> => {
  const ai = getAi();
  let prompt = (FIELD_SUGGESTION_PROMPTS[mode] as any)?.[field as string];
  if (!prompt) {
    throw new Error(`No suggestion prompt found for ${mode}.${String(field)}`);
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
    return response.text.trim().replace(/^"|"$/g, '');
  } catch (error) {
    console.error("Error generating field suggestion:", error);
    throw new Error("Failed to generate field suggestion from Gemini API.");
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
  const ai = getAi();
  
  // Step 1: Generate a new, random product idea first.
  const productIdeaPrompt = `Invent a fictional, trendy, and specific product that could be sold on Shopify. Provide only the product name and a very brief, one-sentence description. For example: 'The Nomad's Brew' - a portable, all-in-one coffee brewing kit for travelers. Another example: 'ChronoCube' - a minimalist desk clock that displays your daily calendar events. Be creative and unique.`;
  
  // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
  const productIdeaResponse: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: productIdeaPrompt,
  }));
  const newProductIdea = productIdeaResponse.text.trim();

  // Step 2: Use the newly generated product idea to create the main prompt.
  const prompt = `Generate a complete, filled-out example for a marketing ${mode} for the following fictional, trendy Shopify product: "${newProductIdea}". Provide concise, creative, and compelling content for each field. Ensure the generated content is specific to this product.`;

  const schema = (AUTO_GENERATE_SCHEMAS as any)[mode];
  if (!schema) {
    throw new Error(`No schema found for auto-generating ${mode}.`);
  }

  try {
    // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    }));
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error auto-generating form content:", error);
    throw new Error("Failed to auto-generate form content from Gemini API.");
  }
};

export const extractInfoFromScript = async (scriptContent: string): Promise<any> => {
  const ai = getAi();
  const prompt = `
    Analyze the following video script from a marketing perspective. Your goal is to extract information that would be useful for a Shopify merchant.
    
    SCRIPT:
    ---
    ${scriptContent}
    ---

    Based on the script, provide your best guess for the following fields. Focus on the commercial aspects. If a field is not clear, leave it blank.
  `;
  try {
    // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            product: { type: Type.STRING, description: 'The specific product being sold in the script.' },
            goal: { type: Type.STRING, description: 'The primary sales goal of the script (e.g., "Drive traffic to product page", "Promote a limited-time offer").' },
            audience: { type: Type.STRING, description: 'The target customer for this product (e.g., "New moms", "College students").' },
            message: { type: Type.STRING, description: 'The core value proposition or unique selling point mentioned.' },
            customer: { type: Type.STRING, description: 'A brief description of the ideal customer based on the script\'s tone and content.' },
          }
        },
      },
    }));
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error extracting info from script:", error);
    throw new Error("Failed to extract information from script using Gemini API.");
  }
};

export const explainText = async (query: string): Promise<{ text: string; sources: any[] }> => {
  const ai = getAi();
  const prompt = `As a world-class expert researcher, provide a clear and concise explanation for the following query, tailored for a marketing professional. Define key terms, provide context, and use examples where helpful. If the query is just a term, define it. If it's a question, answer it comprehensively.\n\nQUERY:\n"${query}"`;
  
  try {
    // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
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

    return { text: response.text, sources };
  } catch (error) {
    console.error("Error explaining text:", error);
    throw new Error("Failed to get explanation from Gemini API.");
  }
};

export const getKpiDefinition = async (kpiName: string): Promise<{ definition: string; isMarketingKpi: boolean; }> => {
  const ai = getAi();
  const prompt = `
# ROLE: Senior Marketing Analyst & Dictionary Editor
# TASK:
Analyze the provided term.
1.  Determine if it is a recognized and relevant Key Performance Indicator (KPI) in the context of digital marketing, e-commerce, or business growth.
2.  If it is a relevant KPI, provide a concise, clear definition suitable for a marketing professional.
3.  If it is NOT a relevant KPI, state that it's not a standard marketing term and briefly explain what it might refer to if possible.
Generate a JSON object that strictly adheres to the provided schema. Do not add any text before or after the JSON object.

# TERM: "${kpiName}"
  `;
  try {
    // FIX: Typed the response from ai.models.generateContent to resolve property access errors.
    const response: GenerateContentResponse = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            definition: { 
              type: Type.STRING, 
              description: "The definition of the term, or a statement that it is not a recognized marketing KPI." 
            },
            isMarketingKpi: { 
              type: Type.BOOLEAN, 
              description: "True if the term is a relevant marketing/e-commerce KPI, false otherwise." 
            }
          }
        },
      },
    }));
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error getting KPI definition:", error);
    throw new Error(`Failed to get definition for ${kpiName} from Gemini API.`);
  }
};
