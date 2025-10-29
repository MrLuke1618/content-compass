import React from 'react';
import ResultCard from '../ResultCard';
import { TeachingSection } from './TeachingSection';
import { OperatingMode } from '../../App';

const SubSection: React.FC<{ title: string; icon: string; children: React.ReactNode; mentorNote?: string; }> = ({ title, icon, children, mentorNote }) => {
  return (
    <div className="py-6">
      <h4 className="text-lg font-bold text-text-primary mb-3 flex items-center gap-3">
        <i className={`fas ${icon} text-secondary w-6 text-center`}></i>
        <span>{title}</span>
      </h4>
      {mentorNote && (
        <blockquote className="mb-4 ml-9 p-3 bg-background/50 border-l-4 border-secondary text-text-secondary text-sm italic">
           <strong className="text-text-primary not-italic">Mentor's Note:</strong> {mentorNote}
        </blockquote>
      )}
      <div className="text-text-secondary leading-relaxed prose prose-invert max-w-none pl-9">
        {children}
      </div>
    </div>
  );
};

const BrandGuideResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const {
    foundation,
    archetype,
    voiceGuidelines,
    messagingPillars,
    positioningStatement,
    visualKeywords,
    mentorNotes,
    brandBuilding101
  } = data;
  
  return (
    <ResultCard title="Brand Guide">
      <div className="divide-y divide-border-color/50">
        {foundation && (
          <SubSection title="Brand Foundation" icon="fa-building-columns" mentorNote={mentorNotes?.foundation}>
            <p>{foundation}</p>
          </SubSection>
        )}
        
        {archetype && (
          <SubSection title="Brand Archetype & Personality" icon="fa-masks-theater" mentorNote={mentorNotes?.archetype}>
            <p>{archetype}</p>
          </SubSection>
        )}

        {voiceGuidelines && (
          <SubSection title="Voice & Tone Guidelines" icon="fa-comment-dots" mentorNote={mentorNotes?.voiceGuidelines}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {voiceGuidelines?.weAre?.length > 0 && (
                <div className="bg-background/50 p-3 rounded-md">
                    <h4 className="font-bold text-green-400 mb-2">We Are...</h4>
                    <ul className="list-disc pl-5 text-sm space-y-1">
                        {voiceGuidelines.weAre.map((item: string, i: number) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
              )}
              {voiceGuidelines?.weAreNot?.length > 0 && (
                <div className="bg-background/50 p-3 rounded-md">
                    <h4 className="font-bold text-red-400 mb-2">We Are Not...</h4>
                    <ul className="list-disc pl-5 text-sm space-y-1">
                        {voiceGuidelines.weAreNot.map((item: string, i: number) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
              )}
            </div>
          </SubSection>
        )}

        {messagingPillars && messagingPillars.length > 0 && (
          <SubSection title="Core Messaging Pillars" icon="fa-light-ceiling" mentorNote={mentorNotes?.messagingPillars}>
            <div className="flex flex-wrap gap-2">
              {messagingPillars?.map((item: string, index: number) => (
                <span key={index} className="bg-secondary/20 text-secondary text-sm font-semibold px-3 py-1 rounded-full">{item}</span>
              ))}
            </div>
          </SubSection>
        )}

         {positioningStatement && (
          <SubSection title="Competitive Positioning Statement" icon="fa-bullseye-arrow" mentorNote={mentorNotes?.positioningStatement}>
            <blockquote className="border-l-4 border-secondary pl-4 italic">{positioningStatement}</blockquote>
          </SubSection>
         )}

        {visualKeywords && visualKeywords.length > 0 && (
          <SubSection title="Visual Identity Keywords" icon="fa-palette" mentorNote={mentorNotes?.visualKeywords}>
              <div className="flex flex-wrap gap-2">
              {visualKeywords?.map((item: string, index: number) => (
                <span key={index} className="bg-border-color text-text-primary text-sm font-semibold px-3 py-1 rounded-full">{item}</span>
              ))}
            </div>
          </SubSection>
        )}

        {brandBuilding101 && (
            <div className="pt-4">
                <TeachingSection title="Brand-Building 101" icon="fa-graduation-cap">
                  {brandBuilding101.whatIsArchetype && (
                    <div>
                      <h4 className="font-bold text-text-primary mb-2">What is a Brand Archetype?</h4>
                      <p>{brandBuilding101.whatIsArchetype}</p>
                    </div>
                  )}
                  {brandBuilding101.whyPillarsMatter && (
                    <div>
                      <h4 className="font-bold text-text-primary mt-4 mb-2">Why Messaging Pillars Matter</h4>
                      <p>{brandBuilding101.whyPillarsMatter}</p>
                    </div>
                  )}
                </TeachingSection>
            </div>
        )}
      </div>
    </ResultCard>
  );
};

export default BrandGuideResult;