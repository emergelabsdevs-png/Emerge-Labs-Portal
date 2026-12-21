import { FormEvent, useEffect, useState } from 'react';
import type { AuthMode, AuthStep, User } from '../types';
import { PasswordInput } from './PasswordInput';

interface RoadmapAccessViewProps {
  authMode: AuthMode;
  authStep: AuthStep;
  initialAccountType: 'member' | 'developer';
  hasPassword: boolean;
  currentUser: User | null;
  hasPendingApplication: boolean;
  onChangeAuthMode: (mode: AuthMode) => void;
  onChangeAuthStep: (step: AuthStep) => void;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onSendCode: (email: string, type: 'member' | 'developer', name: string) => Promise<boolean>;
  onVerifyCode: (email: string, code: string) => Promise<string | null>;
  onSetPassword: (password: string) => Promise<string | null>;
  onAfterPassword: () => void;
  onSubmitResume: (resume: string) => Promise<string | null>;
  onFinishAuth: () => void;
}

const PHASES = [
  {
    phase: 'Phase 01',
    status: 'Completed',
    statusColor: 'text-emerald-700',
    topBar: 'bg-emerald-500',
    title: 'Core Architecture & Netcode',
    body: 'Built zero-allocation event queues, deterministic movement physics, and our modular rendering pipeline.',
  },
  {
    phase: 'Phase 02',
    status: 'Active Sprint',
    statusColor: 'text-emerge-blue',
    topBar: 'blue-cta',
    title: 'Vertical Slice & Combat Loop',
    body: 'Polishing enemy AI behaviors, high-contrast HUD cues, and adaptive combat audio stems.',
  },
  {
    phase: 'Phase 03',
    status: 'Upcoming',
    statusColor: 'text-emerge-orange',
    topBar: 'orange-cta',
    title: 'Public Playtest & Beta',
    body: 'Opening community demo builds directly on this portal with live feedback threads and patch notes.',
  },
];

export function RoadmapAccessView({
  authMode,
  authStep,
  initialAccountType,
  hasPassword,
  onChangeAuthMode,
  onChangeAuthStep,
  onLogin,
  onSendCode,
  onVerifyCode,
  onSetPassword,
  onAfterPassword,
  onSubmitResume,
  onFinishAuth,
}: RoadmapAccessViewProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [signupEmail, setSignupEmail] = useState('');
  const [accountType, setAccountType] = useState<'member' | 'developer'>(initialAccountType);
  const [displayName, setDisplayName] = useState('');

  const [targetEmail, setTargetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [resumeText, setResumeText] = useState('');
  const [resumeError, setResumeError] = useState('');

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAccountType(initialAccountType);
  }, [initialAccountType]);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setBusy(true);
    try {
      const err = await onLogin(loginEmail.trim().toLowerCase(), loginPassword);
      if (err) setLoginError(err);
      else setLoginPassword('');
    } finally {
      setBusy(false);
    }
  };

  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = signupEmail.trim().toLowerCase();
    setBusy(true);
    try {
      const ok = await onSendCode(email, accountType, displayName.trim());
      if (ok) {
        setTargetEmail(email);
        setOtpCode('');
        setOtpError('');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    const email = loginEmail.trim().toLowerCase();
    setBusy(true);
    try {
      const ok = await onSendCode(email, 'member', '');
      if (ok) {
        setTargetEmail(email);
        setOtpCode('');
        setOtpError('');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setOtpError('');
    setBusy(true);
    try {
      const err = await onVerifyCode(targetEmail, otpCode.trim());
      if (err) {
        setOtpError(err);
      } else {
        setNewPassword('');
        setPasswordError('');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setBusy(true);
    try {
      const err = await onSetPassword(newPassword);
      if (err) setPasswordError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleResumeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResumeError('');
    setBusy(true);
    try {
      const err = await onSubmitResume(resumeText.trim());
      if (err) setResumeError(err);
      else setResumeText('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Access Card */}
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="bg-emerge-navy text-white p-6">
          <h2 className="font-display text-xl font-extrabold">Request access</h2>
          <p className="text-xs text-slate-300 mt-1">
            Log in with your password, or sign up with a 6-digit code sent to your email.
          </p>
        </div>

        {authStep === 'credentials' && (
          <div className="p-6">
            <div className="flex gap-1 mb-5 p-1 bg-slate-100 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => onChangeAuthMode('login')}
                className={`flex-1 py-2 rounded-lg transition-colors ${
                  authMode === 'login' ? 'bg-white shadow-xs text-emerge-navy' : 'text-slate-500 hover:text-emerge-navy'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onChangeAuthMode('signup')}
                className={`flex-1 py-2 rounded-lg transition-colors ${
                  authMode === 'signup' ? 'bg-white shadow-xs text-emerge-navy' : 'text-slate-500 hover:text-emerge-navy'
                }`}
              >
                Sign up
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Email
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Password
                  <div className="mt-1">
                    <PasswordInput
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={setLoginPassword}
                    />
                  </div>
                </label>

                {loginError && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full orange-cta text-white font-bold text-sm py-3 rounded-xl transition-colors disabled:opacity-60"
                >
                  {busy ? 'Logging in...' : 'Log in'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleForgot}
                  className="w-full text-xs font-semibold text-emerge-blue hover:underline py-1"
                >
                  No password yet, or forgot it? Email me a code
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Gmail / email address
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Account type
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value as 'member' | 'developer')}
                    className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                  >
                    <option value="member">Normal account (member)</option>
                    <option value="developer">Developer account (needs approval)</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Display name (optional)
                  <input
                    type="text"
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full orange-cta text-white font-bold text-sm py-3 rounded-xl transition-colors disabled:opacity-60"
                >
                  {busy ? 'Sending code...' : 'Send 6-digit code'}
                </button>
              </form>
            )}
          </div>
        )}

        {authStep === 'otp' && (
          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-700">
              A verification code was created for <strong>{targetEmail}</strong>.
            </p>
            <form onSubmit={handleOtpSubmit} className="space-y-3">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                aria-label="6-digit code"
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center font-mono font-bold tracking-[0.4em] text-base focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              />
              {otpError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {otpError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onChangeAuthStep('credentials')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 blue-cta text-white font-bold text-sm py-2.5 rounded-xl disabled:opacity-60"
                >
                  {busy ? 'Verifying...' : 'Verify email'}
                </button>
              </div>
            </form>
          </div>
        )}

        {authStep === 'password' && (
          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-700">
              Email verified. Choose a password (8+ characters) so next time you can log in without a code.
            </p>
            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              <PasswordInput
                minLength={8}
                maxLength={72}
                required
                autoComplete="new-password"
                ariaLabel="New password"
                value={newPassword}
                onChange={setNewPassword}
              />
              {passwordError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {passwordError}
                </p>
              )}
              <div className="flex gap-2">
                {hasPassword && (
                  <button
                    type="button"
                    onClick={onAfterPassword}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Skip
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 blue-cta text-white font-bold text-sm py-2.5 rounded-xl disabled:opacity-60"
                >
                  {busy ? 'Saving...' : 'Save password'}
                </button>
              </div>
            </form>
          </div>
        )}

        {authStep === 'resume' && (
          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-700">
              Developer application: paste your resume or tell us about your experience. Only founders can read it.
            </p>
            <form onSubmit={handleResumeSubmit} className="space-y-3">
              <textarea
                rows={7}
                minLength={20}
                maxLength={4000}
                required
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Tell us what you build, tools you use, and links to work..."
                className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              />
              {resumeError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {resumeError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onFinishAuth}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Not now
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 orange-cta text-white font-bold text-sm py-2.5 rounded-xl disabled:opacity-60"
                >
                  {busy ? 'Sending...' : 'Send application'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Studio Roadmap */}
      <div>
        <div className="max-w-3xl mb-6">
          <p className="text-xs font-semibold text-emerge-orange">Studio Roadmap & Recruitment</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-emerge-navy mt-1">
            Production Milestones & Joining Emerge Labs
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
            Follow our production phases below or request a developer account above.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PHASES.map((item) => (
            <div
              key={item.phase}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
            >
              <div className={`h-1.5 w-full ${item.topBar}`} />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs mb-3">
                  <span className={`font-bold ${item.statusColor}`}>{item.status}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-400 font-mono tabular-nums">{item.phase}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-emerge-navy">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
