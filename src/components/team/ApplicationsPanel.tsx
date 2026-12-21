import { useState } from 'react';
import type { DeveloperApplication, User } from '../../types';
import { SocialLinksRow } from '../SharedUI';

interface ApplicationsPanelProps {
  applications: DeveloperApplication[];
  users: User[];
  currentUser: User;
  votes: Record<string, Record<string, number>>;
  myVotes: Record<string, string>;
  onCastVote: (subject: string, choice: string) => void;
  onApprove: (appId: string) => void;
}

export function ApplicationsPanel({
  applications,
  users,
  currentUser,
  votes,
  myVotes,
  onCastVote,
  onApprove,
}: ApplicationsPanelProps) {
  const [subTab, setSubTab] = useState<'pending' | 'all'>('pending');
  const isFounder = currentUser.role === 'founder';

  const pending = applications.filter((a) => a.status === 'pending');
  const visible = subTab === 'pending' ? pending : applications;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
        <h3 className="font-display font-bold text-lg text-emerge-navy">
          Developer applications
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Review verified applicants, vote on fit, and approve developer access.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setSubTab('pending')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            subTab === 'pending'
              ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
              : 'text-slate-600 hover:text-emerge-navy border border-transparent'
          }`}
        >
          <span>Pending</span>
          <span className="font-mono text-[11px] tabular-nums text-emerge-orange font-bold">
            {pending.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            subTab === 'all'
              ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
              : 'text-slate-600 hover:text-emerge-navy border border-transparent'
          }`}
        >
          <span>All applicants</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {applications.length}
          </span>
        </button>
      </div>

      <div className="p-5 sm:p-6">
        {visible.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            {subTab === 'pending' ? 'No pending applications.' : 'No applications recorded yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visible.map((app) => {
              const verified = users.some((u) => u.id === app.userId && u.verified);
              const subject = `app:${app.userId}`;
              const tally = votes[subject] || {};
              const myChoice = myVotes[subject];

              return (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-display font-bold text-sm text-emerge-navy">
                        {app.name || app.userEmail}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="text-xs text-slate-600 break-all">{app.userEmail}</span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 mt-1 break-all">
                      {app.userId}
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5">
                      Role: <strong className="text-emerge-navy">{app.requestedRole}</strong>
                      <span className="mx-1.5 text-slate-300">·</span>
                      Status: <strong className="text-emerge-navy">{app.status}</strong>
                      <span className="mx-1.5 text-slate-300">·</span>
                      Email {verified ? 'verified' : 'not verified yet'}
                    </p>
                  </div>

                  <details className="bg-white border border-slate-200 rounded-lg p-3 text-xs">
                    <summary className="font-bold text-emerge-navy cursor-pointer">
                      Resume and links
                    </summary>
                    <div className="mt-2.5 flex flex-wrap gap-2 items-center">
                      <SocialLinksRow socials={app.socials} />
                    </div>
                    <p className="whitespace-pre-wrap text-slate-700 mt-2 leading-relaxed">
                      {app.resume || 'No resume sent yet.'}
                    </p>
                  </details>

                  {isFounder ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        {(['yes', 'no'] as const).map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => onCastVote(subject, choice)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors tabular-nums ${
                              myChoice === choice
                                ? 'blue-cta text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {choice === 'yes' ? 'Yes' : 'No'} ({tally[choice] || 0})
                          </button>
                        ))}
                      </div>

                      {app.status === 'pending' && (
                        <button
                          type="button"
                          disabled={!verified}
                          onClick={() => onApprove(app.id)}
                          className="orange-cta text-white text-xs font-bold px-4 py-2 rounded-lg disabled:opacity-40 whitespace-nowrap"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Only a founder can vote or approve.</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
