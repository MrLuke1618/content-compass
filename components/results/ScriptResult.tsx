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

const ScriptResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const {
    conceptTitle,
    psychologicalDriver,
    storyboard,
    mentorNotes,
    deconstruction
  } = data;

  return (
    <ResultCard title={`Video Script: "${conceptTitle || 'Untitled Concept'}"`}>
      <div className="divide-y divide-border-color/50">
          {psychologicalDriver && (
            <SubSection title="Core Psychological Driver" icon="fa-brain" mentorNote={mentorNotes?.psychologicalDriver}>
              <p>{psychologicalDriver}</p>
            </SubSection>
          )}

          {storyboard?.length > 0 && (
            <div className="py-6">
               <h4 className="text-lg font-bold text-text-primary mb-3 flex items-center gap-3">
                <i className={`fas fa-clapperboard text-secondary w-6 text-center`}></i>
                <span>Shot-by-Shot Storyboard</span>
              </h4>
              {mentorNotes?.storyboard && (
                <blockquote className="mb-4 ml-9 p-3 bg-background/50 border-l-4 border-secondary text-text-secondary text-sm italic">
                   <strong className="text-text-primary not-italic">Mentor's Note:</strong> {mentorNotes.storyboard}
                </blockquote>
              )}
              <div className="space-y-4 pl-9">
                  {storyboard.map((shot: any, index: number) => (
                    <div key={index} className="p-4 bg-background/50 rounded-md border border-border-color/50">
                        <h5 className="font-bold text-secondary">{`${shot.shot || `Shot ${index + 1}`} ${shot.timing ? `(${shot.timing})` : ''}`}</h5>
                         {shot.mentorNote && (
                            <blockquote className="my-2 p-2 bg-primary/50 border-l-2 border-secondary/50 text-text-secondary text-xs italic">
                               <strong className="text-text-primary not-italic">Mentor's Note:</strong> {shot.mentorNote}
                            </blockquote>
                         )}
                         <div className="mt-2 space-y-2 text-sm">
                            {shot.visual && <p><strong className="text-text-primary">Visual:</strong> {shot.visual}</p>}
                            {shot.audio && <p><strong className="text-text-primary">Audio/VO:</strong> {shot.audio}</p>}
                            {shot.onScreenText && <p><strong className="text-text-primary">On-Screen Text:</strong> {shot.onScreenText}</p>}
                         </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
          
          {deconstruction && (
            <div className="pt-4">
                <TeachingSection title="Deconstructing the Formula" icon="fa-graduation-cap">
                  <div className="space-y-3">
                    {deconstruction.hook && <p><strong className="text-secondary">The Hook (0-3s):</strong> {deconstruction.hook}</p>}
                    {deconstruction.problem && <p><strong className="text-secondary">The Problem (4-8s):</strong> {deconstruction.problem}</p>}
                    {deconstruction.solution && <p><strong className="text-secondary">The Solution (9-20s):</strong> {deconstruction.solution}</p>}
                    {deconstruction.cta && <p><strong className="text-secondary">The CTA (21-25s):</strong> {deconstruction.cta}</p>}
                  </div>
                </TeachingSection>
            </div>
          )}
      </div>
    </ResultCard>
  );
};

export default ScriptResult;