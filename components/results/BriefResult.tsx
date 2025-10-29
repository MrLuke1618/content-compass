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

const BriefResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const {
    objective,
    customerProfile,
    salesArgument,
    mandatories,
    successFactor,
    risk,
    mentorNotes,
    teardown
  } = data;
  
  return (
    <ResultCard title="Sales Brief">
      <div className="divide-y divide-border-color/50">
        {objective && (
          <SubSection title="Key Commercial Objective" icon="fa-sack-dollar" mentorNote={mentorNotes?.objective}>
            <p>{objective}</p>
          </SubSection>
        )}
        
        {customerProfile && (
          <SubSection title="The Customer's Inner World" icon="fa-user-astronaut" mentorNote={mentorNotes?.customerProfile}>
            <div className="space-y-3 text-sm">
              {customerProfile.title && <h4 className="font-bold text-secondary">{customerProfile.title}</h4>}
              {customerProfile.demographics && <p><strong className="text-text-primary">The Basics:</strong> {customerProfile.demographics}</p>}
              {customerProfile.problem && <p><strong className="text-text-primary">Their Problem:</strong> {customerProfile.problem}</p>}
              {customerProfile.desire && <p><strong className="text-text-primary">Their Desire:</strong> {customerProfile.desire}</p>}
              {customerProfile.triggers && <p><strong className="text-text-primary">Emotional Triggers:</strong> {customerProfile.triggers}</p>}
              {customerProfile.impact && <p><strong className="text-text-primary">Daily Life Impact:</strong> {customerProfile.impact}</p>}
            </div>
          </SubSection>
        )}

        {salesArgument && (
          <SubSection title="Core Sales Argument" icon="fa-gavel" mentorNote={mentorNotes?.salesArgument}>
            <p>{salesArgument}</p>
          </SubSection>
        )}

        {mandatories && (
          <SubSection title="Creative Mandatories for Conversion" icon="fa-check-double" mentorNote={mentorNotes?.mandatories}>
           {Array.isArray(mandatories) ? (
              <ul className="list-disc pl-5 space-y-1">
                {mandatories.map((item: string, index: number) => <li key={index}>{item}</li>)}
              </ul>
            ) : (
              <p>{mandatories}</p>
            )}
          </SubSection>
        )}
        
        {successFactor && (
            <SubSection title="Critical Success Factor" icon="fa-bullseye" mentorNote={mentorNotes?.successFactor}>
                <p>{successFactor}</p>
            </SubSection>
        )}
        
        {risk && (
            <SubSection title="The Biggest Risk" icon="fa-triangle-exclamation" mentorNote={mentorNotes?.risk}>
                <p>{risk}</p>
            </SubSection>
        )}
        
        {teardown && (
            <div className="pt-4">
                <TeachingSection title="Marketing Teardown" icon="fa-graduation-cap">
                  {teardown.keyConcepts && teardown.keyConcepts.length > 0 && (
                    <div>
                      <h4 className="font-bold text-text-primary mb-2">Key Concepts:</h4>
                      <ul className="list-disc pl-5 space-y-2">
                        {teardown.keyConcepts?.map((concept: any, index: number) => (
                          <li key={index}>
                            <strong className="text-secondary">{concept.term}:</strong> {concept.definition}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {teardown.rationale && (
                    <div>
                      <h4 className="font-bold text-text-primary mt-4 mb-2">Strategic Rationale:</h4>
                      <p>{teardown.rationale}</p>
                    </div>
                  )}
                </TeachingSection>
            </div>
        )}
      </div>
    </ResultCard>
  );
};

export default BriefResult;