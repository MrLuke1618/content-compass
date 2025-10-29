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


const EmailResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const { emails, masterclass } = data;

  return (
    <ResultCard title="Email Sequence">
        <div className="divide-y divide-border-color/50">
            {emails?.map((email: any, index: number) => (
                <SubSection key={index} title={email.purpose || `Email ${index + 1}`} icon="fa-envelope-open-text" mentorNote={email.mentorNote}>
                  <div className="space-y-3">
                    {email.subject && <p className="text-sm"><strong className="text-text-primary">Subject:</strong> <span className="font-mono bg-background/50 px-2 py-1 rounded">{email.subject}</span></p>}
                    {email.body && (
                      <div>
                        <strong className="text-text-primary block mb-1">Body:</strong>
                        <div className="p-3 bg-background/50 rounded-md border border-border-color/50 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                          {email.body}
                        </div>
                      </div>
                    )}
                  </div>
                </SubSection>
            ))}

            {masterclass && (
                <div className="pt-4">
                    <TeachingSection title="Email Masterclass" icon="fa-graduation-cap">
                      <div className="space-y-3">
                        {masterclass.email1Strategy && <p><strong className="text-secondary">Strategy for Email 1:</strong> {masterclass.email1Strategy}</p>}
                        {masterclass.email2Strategy && <p><strong className="text-secondary">Strategy for Email 2:</strong> {masterclass.email2Strategy}</p>}
                        {masterclass.email3Strategy && <p><strong className="text-secondary">Strategy for Email 3:</strong> {masterclass.email3Strategy}</p>}
                      </div>
                    </TeachingSection>
                </div>
            )}
        </div>
    </ResultCard>
  );
};

export default EmailResult;