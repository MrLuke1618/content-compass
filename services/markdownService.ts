import { Mode } from './geminiService';

const renderMentorNote = (note?: string) => note ? `> **Mentor's Note:** ${note.replace(/\n/g, '\n> ')}\n\n` : '';
const renderTeachingSection = (title: string, content: string) => content ? `### ${title}\n\n${content}\n\n` : '';
const renderList = (items: any[] | undefined, formatter: (item: any) => string) => {
    if (!Array.isArray(items) || items.length === 0) return '';
    return items.map(item => formatter(item)).join('\n') + '\n\n';
};
const safe = (value: any, fallback: string = '') => value || fallback;

const briefJsonToMarkdown = (data: any): string => {
  if (!data) return '';
  let md = `## 1. Sales Brief\n\n`;

  md += renderMentorNote(data.mentorNotes?.objective);
  if (data.objective) {
    md += `### Key Commercial Objective\n\n${safe(data.objective)}\n\n`;
  }

  md += renderMentorNote(data.mentorNotes?.customerProfile);
  if (data.customerProfile) {
    md += `### The Customer's Inner World\n\n`;
    if(data.customerProfile.title) md += `**Target Customer Profile:** ${safe(data.customerProfile.title)}\n\n`;
    if(data.customerProfile.demographics) md += `**Demographics (The Basics):** ${safe(data.customerProfile.demographics)}\n\n`;
    if(data.customerProfile.problem) md += `**The Problem:** ${safe(data.customerProfile.problem)}\n\n`;
    if(data.customerProfile.desire) md += `**The Desire:** ${safe(data.customerProfile.desire)}\n\n`;
    if(data.customerProfile.triggers) md += `**Emotional Triggers:** ${safe(data.customerProfile.triggers)}\n\n`;
    if(data.customerProfile.impact) md += `**Daily Life Impact:** ${safe(data.customerProfile.impact)}\n\n`;
  }
  
  md += renderMentorNote(data.mentorNotes?.salesArgument);
  if (data.salesArgument) {
    md += `### Core Sales Argument\n\n${safe(data.salesArgument)}\n\n`;
  }
  
  md += renderMentorNote(data.mentorNotes?.mandatories);
  if (data.mandatories) {
    md += `### Creative Mandatories for Conversion\n\n`;
    if (Array.isArray(data.mandatories) && data.mandatories.length > 0) {
        md += renderList(data.mandatories, (m: string) => `- ${safe(m)}`);
    } else if (typeof data.mandatories === 'string' && data.mandatories) {
        md += `${safe(data.mandatories)}\n\n`;
    }
  }
  
  if(data.successFactor) {
    md += `### Critical Success Factor\n\n${safe(data.successFactor)}\n\n`;
  }

  if(data.risk) {
    md += renderMentorNote(data.mentorNotes?.risk);
    md += `### The Biggest Risk\n\n${safe(data.risk)}\n\n`;
  }

  if (data.teardown) {
    let teardownContent = '';
    if (data.teardown.keyConcepts && Array.isArray(data.teardown.keyConcepts) && data.teardown.keyConcepts.length > 0) {
        teardownContent += `**Key Concepts:**\n\n`;
        teardownContent += renderList(data.teardown.keyConcepts, (c: any) => `- **${safe(c.term)}:** ${safe(c.definition)}`);
    }
    if (data.teardown.rationale) {
        teardownContent += `**Strategic Rationale:**\n\n${safe(data.teardown.rationale)}\n\n`;
    }
    if(teardownContent) {
        md += `--- \n### Marketing Teardown\n\n${teardownContent}`;
    }
  }

  return md;
};

const personaJsonToMarkdown = (data: any): string => {
    if (!data) return '';
    let md = `## 2. Buyer Persona\n\n`;

    md += renderMentorNote(data.mentorNotes?.persona);
    if(data.name || data.archetype) {
        let title = `### `;
        if (data.name) title += `${safe(data.name)}`;
        if (data.archetype) title += `${data.name ? ' - ' : ''}The ${safe(data.archetype)}`;
        title += `\n\n`;
        md += title;
    }

    md += renderMentorNote(data.mentorNotes?.psychologicalProfile);
    if (Array.isArray(data.psychologicalProfile) && data.psychologicalProfile.length > 0) {
        md += `### Psychological Profile\n\n` + renderList(data.psychologicalProfile, (p: string) => `- ${safe(p)}`);
    }
    
    md += renderMentorNote(data.mentorNotes?.conversionBlockers);
     if (Array.isArray(data.conversionBlockers) && data.conversionBlockers.length > 0) {
        md += `### Key Conversion Blockers\n\n` + renderList(data.conversionBlockers, (b: string) => `- ${safe(b)}`);
    }

    md += renderMentorNote(data.mentorNotes?.digitalJourney);
    if(data.digitalJourney) {
        md += `### Digital Journey & Key Trust Signals\n\n${safe(data.digitalJourney)}\n\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.marketingAngle);
    if(data.marketingAngle) {
        md += `### The Most Effective Marketing Angle\n\n${safe(data.marketingAngle)}\n\n`;
    }

    if (data.learningCorner) {
        let learningContent = '';
        learningContent += renderTeachingSection("Demographics vs. Psychographics", data.learningCorner.demographicsVsPsychographics);
        learningContent += renderTeachingSection("Why 'Conversion Blockers' Matter", data.learningCorner.whyBlockersMatter);
        if(learningContent) {
            md += `--- \n### Learning Corner\n\n${learningContent}`;
        }
    }

    return md;
};

const campaignJsonToMarkdown = (data: any): string => {
    if (!data) return '';
    let md = `## 3. Growth Campaign\n\n`;
    if(data.campaignName) {
        md += `### Campaign Architecture: "${safe(data.campaignName)}"\n\n`;
    }

    md += renderMentorNote(data.mentorNotes?.northStarMetric);
    if(data.northStarMetric) {
        md += `#### North Star Metric & Objective\n\n${safe(data.northStarMetric)}\n\n`;
    }

    md += renderMentorNote(data.mentorNotes?.phasedRollout);
    if (Array.isArray(data.phasedRollout) && data.phasedRollout.length > 0) {
        md += `#### Phased Rollout Strategy\n\n`;
        data.phasedRollout.forEach((p: any) => {
            if (!p) return;
            md += `**${safe(p.phaseName)} ${p.duration ? `(${safe(p.duration)})` : ''}**\n\n`;
            if (p.objective) md += `- **Objective:** ${safe(p.objective)}\n`;
            if (p.tactics) md += `- **Tactics:** ${safe(p.tactics)}\n`;
            md += `\n`;
        });
    }

    md += renderMentorNote(data.mentorNotes?.budgetAllocation);
    if(data.budgetAllocation) {
        md += `#### Strategic Budget Allocation\n\n${safe(data.budgetAllocation)}\n\n`;
    }

    md += renderMentorNote(data.mentorNotes?.performanceDashboard);
    if(data.performanceDashboard) {
        md += `#### Performance Dashboard\n\n`;
        const top = data.performanceDashboard.topOfFunnel;
        const mid = data.performanceDashboard.middleOfFunnel;
        const bot = data.performanceDashboard.bottomOfFunnel;
        md += `- **Top of Funnel (Awareness):** ${Array.isArray(top) && top.length > 0 ? top.join(', ') : 'N/A'}\n\n`;
        md += `- **Middle of Funnel (Consideration):** ${Array.isArray(mid) && mid.length > 0 ? mid.join(', ') : 'N/A'}\n\n`;
        md += `- **Bottom of Funnel (Conversion):** ${Array.isArray(bot) && bot.length > 0 ? bot.join(', ') : 'N/A'}\n\n`;
    }

    if(data.successFactor) {
        md += `#### Critical Success Factor\n\n${safe(data.successFactor)}\n\n`;
    }
    if(data.failurePoint) {
        md += renderMentorNote(data.mentorNotes?.failurePoint);
        md += `#### Mentor's Warning: The Most Common Failure Point\n\n${safe(data.failurePoint)}\n\n`;
    }

    if (data.strategySession) {
        let strategyContent = '';
        strategyContent += renderTeachingSection("Understanding the Marketing Funnel", data.strategySession.marketingFunnel);
        strategyContent += renderTeachingSection("The Power of a Phased Rollout", data.strategySession.phasedRolloutPower);
        if(strategyContent) {
            md += `--- \n### Strategy Session\n\n${strategyContent}`;
        }
    }

    return md;
};

const scriptJsonToMarkdown = (data: any): string => {
    if (!data) return '';
    let md = `## 4. Video Script\n\n`;
    if(data.conceptTitle) {
        md += `### Concept: "${safe(data.conceptTitle)}"\n\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.psychologicalDriver);
    if(data.psychologicalDriver) {
        md += `#### Core Psychological Driver\n\n${safe(data.psychologicalDriver)}\n\n`;
    }

    md += renderMentorNote(data.mentorNotes?.storyboard);
    if (Array.isArray(data.storyboard) && data.storyboard.length > 0) {
        md += `#### Shot-by-Shot Storyboard\n\n`;
        data.storyboard.forEach((s: any) => {
            if (!s) return;
            md += renderMentorNote(s.mentorNote);
            md += `**${safe(s.shot, 'Unnamed Shot')} ${s.timing ? `(${safe(s.timing)})` : ''}**\n\n`;
            if (s.visual) md += `- **Visual:** ${safe(s.visual)}\n`;
            if (s.audio) md += `- **Audio/VO:** ${safe(s.audio)}\n`;
            if (s.onScreenText) md += `- **On-Screen Text:** ${safe(s.onScreenText)}\n`;
            md += `\n`;
        });
    }

    if (data.deconstruction) {
        let deconstructionContent = '';
        if(data.deconstruction.hook) deconstructionContent += `**The Hook (0-3s):** ${safe(data.deconstruction.hook)}\n\n`;
        if(data.deconstruction.problem) deconstructionContent += `**The Problem (4-8s):** ${safe(data.deconstruction.problem)}\n\n`;
        if(data.deconstruction.solution) deconstructionContent += `**The Solution (9-20s):** ${safe(data.deconstruction.solution)}\n\n`;
        if(data.deconstruction.cta) deconstructionContent += `**The CTA (21-25s):** ${safe(data.deconstruction.cta)}\n\n`;

        if(deconstructionContent) {
            md += `--- \n### Deconstructing the Formula\n\n${deconstructionContent}`;
        }
    }
    return md;
};

const emailJsonToMarkdown = (data: any): string => {
    if (!data) return '';
    let md = `## 5. Email Sequence\n\n`;
    if (Array.isArray(data.emails) && data.emails.length > 0) {
        data.emails.forEach((e: any, index: number) => {
            if (!e) return;
            md += renderMentorNote(e.mentorNote);
            md += `### Email ${index + 1}: ${safe(e.purpose)}\n\n`;
            if (e.subject) md += `**Subject:** ${safe(e.subject)}\n\n`;
            if (e.body) md += `**Body:**\n\n${safe(e.body)}\n\n`;
        });
    }

    if (data.masterclass) {
        let masterclassContent = '';
        if(data.masterclass.email1Strategy) masterclassContent += `**Strategy for Email 1:** ${safe(data.masterclass.email1Strategy)}\n\n`;
        if(data.masterclass.email2Strategy) masterclassContent += `**Strategy for Email 2:** ${safe(data.masterclass.email2Strategy)}\n\n`;
        if(data.masterclass.email3Strategy) masterclassContent += `**Strategy for Email 3:** ${safe(data.masterclass.email3Strategy)}\n\n`;
        
        if (masterclassContent) {
            md += `--- \n### Email Masterclass\n\n${masterclassContent}`;
        }
    }

    return md;
};

const brandGuideJsonToMarkdown = (data: any): string => {
    if (!data) return '';
    let md = `## 6. Brand Guide\n\n`;
    
    md += renderMentorNote(data.mentorNotes?.foundation);
    if(data.foundation) {
        md += `### Brand Foundation\n\n${safe(data.foundation)}\n\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.archetype);
    if(data.archetype) {
        md += `### Brand Archetype & Personality\n\n${safe(data.archetype)}\n\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.voiceGuidelines);
    if(data.voiceGuidelines) {
        md += `### Voice & Tone Guidelines\n\n`;
        const weAre = data.voiceGuidelines.weAre;
        const weAreNot = data.voiceGuidelines.weAreNot;
        if(Array.isArray(weAre) && weAre.length > 0) md += `- **We Are:** ${safe(weAre.join(', '))}\n\n`;
        if(Array.isArray(weAreNot) && weAreNot.length > 0) md += `- **We Are Not:** ${safe(weAreNot.join(', '))}\n\n`;
        md += `\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.messagingPillars);
    if(Array.isArray(data.messagingPillars) && data.messagingPillars.length > 0) {
        md += `### Core Messaging Pillars\n\n` + renderList(data.messagingPillars, p => `- ${safe(p)}`);
    }

    md += renderMentorNote(data.mentorNotes?.positioningStatement);
    if(data.positioningStatement) {
        md += `### Competitive Positioning Statement\n\n${safe(data.positioningStatement)}\n\n`;
    }
    
    md += renderMentorNote(data.mentorNotes?.visualKeywords);
    if(Array.isArray(data.visualKeywords) && data.visualKeywords.length > 0) {
        md += `### Visual Identity Keywords\n\n` + renderList(data.visualKeywords, k => `- ${safe(k)}`);
    }
    
    if (data.brandBuilding101) {
        let brandBuildingContent = '';
        brandBuildingContent += renderTeachingSection("What is a Brand Archetype?", data.brandBuilding101.whatIsArchetype);
        brandBuildingContent += renderTeachingSection("Why Messaging Pillars Matter", data.brandBuilding101.whyPillarsMatter);
        if(brandBuildingContent) {
            md += `--- \n### Brand-Building 101\n\n${brandBuildingContent}`;
        }
    }

    return md;
};

const jsonToMarkdownMap = {
    brief: briefJsonToMarkdown,
    persona: personaJsonToMarkdown,
    campaign: campaignJsonToMarkdown,
    script: scriptJsonToMarkdown,
    email: emailJsonToMarkdown,
    brandGuide: brandGuideJsonToMarkdown,
};

export const getFullDocumentMarkdown = (results: Record<Mode, any | null>): string => {
    const modes: Mode[] = ['brief', 'persona', 'campaign', 'script', 'email', 'brandGuide'];

    let fullDocument = `# Your Content Compass Marketing Strategy\n\nThis document contains all the generated marketing assets from the Content Compass application.`;

    modes.forEach(mode => {
      const result = results[mode];
      if (result) {
        const converter = jsonToMarkdownMap[mode];
        if (converter) {
          const sectionMarkdown = converter(result);
          if (sectionMarkdown.split('\n').length > 2) { // Only add if there's content
             fullDocument += `\n\n---\n\n`;
             fullDocument += sectionMarkdown;
          }
        }
      }
    });
    
    return fullDocument;
};