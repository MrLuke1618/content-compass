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

const PersonaResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const {
    name,
    archetype,
    psychologicalProfile,
    conversionBlockers,
    digitalJourney,
    marketingAngle,
    mentorNotes,
    learningCorner
  } = data;
  
  return (
    <ResultCard title="Buyer Persona">
        <div className="text-center mb-6">
            {name && <h3 className="text-2xl font-bold text-text-primary">{name}</h3>}
            {archetype && <p className="text-secondary font-semibold">{`The ${archetype}`}</p>}
            {mentorNotes?.persona && <p className="text-sm text-text-secondary mt-2 italic"><strong>Mentor's Note:</strong> {mentorNotes.persona}</p>}
        </div>

        <div className="divide-y divide-border-color/50">
            {psychologicalProfile && psychologicalProfile.length > 0 && (
              <SubSection title="Psychological Profile" icon="fa-brain" mentorNote={mentorNotes?.psychologicalProfile}>
                <ul className="list-disc pl-5 space-y-2">
                  {psychologicalProfile?.map((item: string, index: number) => <li key={index}>{item}</li>)}
                </ul>
              </SubSection>
            )}
            
            {conversionBlockers && conversionBlockers.length > 0 && (
              <SubSection title="Key Conversion Blockers" icon="fa-lock" mentorNote={mentorNotes?.conversionBlockers}>
                <ul className="list-disc pl-5 space-y-2">
                  {conversionBlockers?.map((item: string, index: number) => <li key={index}>{item}</li>)}
                </ul>
              </SubSection>
            )}

            {digitalJourney && (
              <SubSection title="Digital Journey & Trust Signals" icon="fa-map-signs" mentorNote={mentorNotes?.digitalJourney}>
                <p>{digitalJourney}</p>
              </SubSection>
            )}
            
            {marketingAngle && (
              <SubSection title="The Most Effective Marketing Angle" icon="fa-lightbulb-on" mentorNote={mentorNotes?.marketingAngle}>
                <p>{marketingAngle}</p>
              </SubSection>
            )}

            {learningCorner && (
                <div className="pt-4">
                    <TeachingSection title="Learning Corner" icon="fa-graduation-cap">
                      {learningCorner.demographicsVsPsychographics && (
                        <div>
                          <h4 className="font-bold text-text-primary mb-2">Demographics vs. Psychographics:</h4>
                          <p>{learningCorner.demographicsVsPsychographics}</p>
                        </div>
                      )}
                      {learningCorner.whyBlockersMatter && (
                        <div>
                          <h4 className="font-bold text-text-primary mt-4 mb-2">Why 'Conversion Blockers' Matter:</h4>
                          <p>{learningCorner.whyBlockersMatter}</p>
                        </div>
                      )}
                    </TeachingSection>
                </div>
            )}
      </div>
    </ResultCard>
  );
};

export default PersonaResult;