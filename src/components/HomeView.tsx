import { LOGO_MARK } from '../lib/logo';

interface HomeViewProps {
  onApplyDeveloper: () => void;
  onReadDevlogs: () => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Sign up',
    body: 'Open Request Access, choose Sign up, and enter your email. We send a 6-digit code to confirm it is yours.',
    accent: 'text-emerge-blue',
  },
  {
    num: '02',
    title: 'Set a password',
    body: 'After verifying the code, choose a password. Next time you log in with email and password, no code is needed.',
    accent: 'text-emerge-blue',
  },
  {
    num: '03',
    title: 'Send your resume',
    body: 'Pick the Developer account type and paste your resume or experience. Only founders can read it.',
    accent: 'text-emerge-blue',
  },
  {
    num: '04',
    title: 'Get approved',
    body: 'Founders vote on your application. Once approved, you can publish devlogs and use the full Team Hub.',
    accent: 'text-emerge-orange',
  },
];

export function HomeView({ onApplyDeveloper, onReadDevlogs }: HomeViewProps) {
  return (
    <section>
      <div className="bg-emerge-navy text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <img
            src={LOGO_MARK}
            alt="Emerge Labs"
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 object-contain"
          />
          <h1
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl mx-auto"
            style={{ textWrap: 'balance' }}
          >
            Become an <span className="brand-gradient-text">Emerge Labs</span> developer
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Four steps from sign-up to your first public devlog and internal studio sprint.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onApplyDeveloper}
              className="orange-cta text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors whitespace-nowrap"
            >
              Apply as a developer
            </button>
            <button
              type="button"
              onClick={onReadDevlogs}
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Read the devlog
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid sm:grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
          {STEPS.map((step) => (
            <div key={step.num} className="bg-white p-7 flex flex-col">
              <span className={`font-mono text-xs font-bold tabular-nums ${step.accent}`}>
                {step.num}
              </span>
              <h2 className="font-display font-bold text-lg text-emerge-navy mt-2">
                {step.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-xs sm:text-sm text-slate-500 mt-8">
          Just here to follow along? Sign up as a normal member to upvote, vote in polls, and comment on devlogs.
        </p>
      </div>
    </section>
  );
}
