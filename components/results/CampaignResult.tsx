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

const CampaignResult: React.FC<{ data: any, operatingMode: OperatingMode }> = ({ data, operatingMode }) => {
  if (!data) return null;

  const {
    campaignName,
    northStarMetric,
    phasedRollout,
    budgetAllocation,
    performanceDashboard,
    successFactor,
    failurePoint,
    mentorNotes,
    strategySession
  } = data;

  return (
    <ResultCard title={`Growth Campaign: "${campaignName || 'Untitled'}"`}>
      <div className="divide-y divide-border-color/50">
        {northStarMetric && (
          <SubSection title="North Star Metric & Objective" icon="fa-star" mentorNote={mentorNotes?.northStarMetric}>
              <p>{northStarMetric}</p>
          </SubSection>
        )}
        
        {phasedRollout && phasedRollout.length > 0 && (
          <SubSection title="Phased Rollout Strategy" icon="fa-road" mentorNote={mentorNotes?.phasedRollout}>
            <div className="space-y-4">
              {phasedRollout?.map((phase: any, index: number) => (
                  <div key={index} className="p-3 bg-background/50 rounded-md border border-border-color/50">
                      {phase.phaseName && <h4 className="font-bold text-secondary">{phase.phaseName} {phase.duration && `(${phase.duration})`}</h4>}
                      {phase.objective && <p className="text-sm"><strong className="text-text-primary">Objective:</strong> {phase.objective}</p>}
                      {phase.tactics && <p className="text-sm"><strong className="text-text-primary">Tactics:</strong> {phase.tactics}</p>}
                  </div>
              ))}
            </div>
          </SubSection>
        )}

        {budgetAllocation && (
          <SubSection title="Strategic Budget Allocation" icon="fa-money-bill-wave" mentorNote={mentorNotes?.budgetAllocation}>
            <p>{budgetAllocation}</p>
          </SubSection>
        )}

        {performanceDashboard && (
          <SubSection title="Performance Dashboard" icon="fa-chart-line" mentorNote={mentorNotes?.performanceDashboard}>
            <div className="space-y-2 text-sm">
                <p><strong className="text-text-primary">Top of Funnel (Awareness):</strong> {performanceDashboard?.topOfFunnel?.join(', ') || 'N/A'}</p>
                <p><strong className="text-text-primary">Middle of Funnel (Consideration):</strong> {performanceDashboard?.middleOfFunnel?.join(', ') || 'N/A'}</p>
                <p><strong className="text-text-primary">Bottom of Funnel (Conversion):</strong> {performanceDashboard?.bottomOfFunnel?.join(', ') || 'N/A'}</p>
            </div>
          </SubSection>
        )}
        
        {successFactor && (
            <SubSection title="Critical Success Factor" icon="fa-bullseye" mentorNote={mentorNotes?.successFactor}>
                <p>{successFactor}</p>
            </SubSection>
        )}
        
        {failurePoint && (
            <SubSection title="Most Common Failure Point" icon="fa-triangle-exclamation" mentorNote={mentorNotes?.failurePoint}>
                <p>{failurePoint}</p>
            </SubSection>
        )}

        {strategySession && (
          <div className="pt-4">
            <TeachingSection title="Strategy Session" icon="fa-graduation-cap">
              {strategySession.marketingFunnel && (
                <div>
                  <h4 className="font-bold text-text-primary mb-2">Understanding the Marketing Funnel:</h4>
                  <p>{strategySession.marketingFunnel}</p>
                </div>
              )}
              {strategySession.phasedRolloutPower && (
                <div>
                  <h4 className="font-bold text-text-primary mt-4 mb-2">The Power of a Phased Rollout:</h4>
                  <p>{strategySession.phasedRolloutPower}</p>
                </div>
              )}
            </TeachingSection>
          </div>
        )}
      </div>
    </ResultCard>
  );
};

export default CampaignResult;