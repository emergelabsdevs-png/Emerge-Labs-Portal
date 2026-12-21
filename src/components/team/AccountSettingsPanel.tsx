import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { LOGO_MARK } from '../../lib/logo';
import { normalizeUrl } from '../../lib/utils';
import type { SocialLinks, ToastType, User } from '../../types';
import { PasswordInput } from '../PasswordInput';
import { AvatarCircle } from '../SharedUI';

interface AccountSettingsPanelProps {
  currentUser: User;
  hasPassword: boolean;
  hasPendingApplication: boolean;
  customLogo: string;
  onOpenVetting: () => void;
  onSaveProfile: (payload: {
    name: string;
    avatar: string | null;
    gender: string;
    socials: SocialLinks;
  }) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
  onSetCustomLogo: (logo: string) => void;
  onToast: (message: string, type?: ToastType) => void;
}

type AccountSubTab = 'profile' | 'security' | 'branding';

export function AccountSettingsPanel({
  currentUser,
  hasPassword,
  hasPendingApplication,
  customLogo,
  onOpenVetting,
  onSaveProfile,
  onChangePassword,
  onSetCustomLogo,
  onToast,
}: AccountSettingsPanelProps) {
  const isStaff = currentUser.role === 'founder' || currentUser.role === 'developer';
  const [subTab, setSubTab] = useState<AccountSubTab>('profile');

  // Profile fields
  const [name, setName] = useState(currentUser.name);
  const [gender, setGender] = useState(currentUser.gender || '');
  const [pendingAvatar, setPendingAvatar] = useState<string | null>(null);
  const [youtube, setYoutube] = useState(currentUser.socials?.youtube || '');
  const [github, setGithub] = useState(currentUser.socials?.github || '');
  const [roblox, setRoblox] = useState(currentUser.socials?.roblox || '');
  const [xLink, setXLink] = useState(currentUser.socials?.x || '');
  const [discord, setDiscord] = useState(currentUser.socials?.discord || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Security fields
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  // Branding fields
  const [logoUrlInput, setLogoUrlInput] = useState('');

  useEffect(() => {
    setName(currentUser.name);
    setGender(currentUser.gender || '');
    setYoutube(currentUser.socials?.youtube || '');
    setGithub(currentUser.socials?.github || '');
    setRoblox(currentUser.socials?.roblox || '');
    setXLink(currentUser.socials?.x || '');
    setDiscord(currentUser.socials?.discord || '');
  }, [currentUser]);

  const handleAvatarPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const side = Math.min(img.width, img.height);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(
        img,
        (img.width - side) / 2,
        (img.height - side) / 2,
        side,
        side,
        0,
        0,
        128,
        128
      );
      setPendingAvatar(canvas.toDataURL('image/jpeg', 0.8));
      URL.revokeObjectURL(objUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      onToast('That file is not a picture.', 'error');
    };
    img.src = objUrl;
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const socials: SocialLinks = {};
    const fields: [keyof SocialLinks, string][] = [
      ['youtube', youtube],
      ['github', github],
      ['roblox', roblox],
      ['x', xLink],
    ];
    for (const [k, raw] of fields) {
      if (raw.trim()) {
        const normalized = normalizeUrl(raw);
        if (!normalized) {
          onToast('Social links must be valid URLs (starting with https://).', 'error');
          return;
        }
        socials[k] = normalized;
      }
    }
    if (discord.trim()) socials.discord = discord.trim();

    setSavingProfile(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        avatar: pendingAvatar,
        gender,
        socials,
      });
      setPendingAvatar(null);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setSavingPwd(true);
    try {
      const err = await onChangePassword(currentPwd, newPwd);
      if (err) {
        setPwdError(err);
      } else {
        setCurrentPwd('');
        setNewPwd('');
      }
    } finally {
      setSavingPwd(false);
    }
  };

  const handleLogoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetCustomLogo(reader.result);
        onToast('Custom navbar logo applied.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUrl = () => {
    const normalized = normalizeUrl(logoUrlInput);
    if (!normalized) {
      onToast('Enter a valid image URL.', 'error');
      return;
    }
    onSetCustomLogo(normalized);
    setLogoUrlInput('');
    onToast('Custom logo URL applied.', 'success');
  };

  const tabs: { id: AccountSubTab; label: string; show: boolean }[] = [
    { id: 'profile', label: 'Profile & socials', show: true },
    { id: 'security', label: hasPassword ? 'Password & security' : 'Set password', show: true },
    { id: 'branding', label: 'Navbar logo', show: isStaff },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
        <h3 className="font-display font-bold text-lg text-emerge-navy">Account & settings</h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 mt-1">
          <span>{currentUser.email}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="font-semibold text-emerge-navy">
            verified {currentUser.role}
            {hasPendingApplication ? ' (developer request pending approval)' : ''}
          </span>
        </div>
        <p className="text-[11px] font-mono text-slate-400 mt-1 select-all break-all">
          System ID: {currentUser.id}
        </p>
        {currentUser.role === 'member' && !hasPendingApplication && (
          <button
            type="button"
            onClick={onOpenVetting}
            className="mt-3 px-4 py-2 rounded-xl orange-cta text-white text-xs font-bold"
          >
            Apply for developer access
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1 overflow-x-auto">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                subTab === t.id
                  ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-emerge-navy border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      <div className="p-5 sm:p-6">
        {subTab === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="space-y-5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-4">
              <AvatarCircle
                name={name || currentUser.name}
                avatar={pendingAvatar || currentUser.avatar}
                role={currentUser.role}
                size="lg"
              />
              <div className="space-y-1.5">
                <label className="inline-block px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors">
                  Change picture
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarPick}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-400">Auto-cropped to 128×128 square.</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block text-xs font-semibold text-slate-700">
                Display name
                <input
                  type="text"
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Gender
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                >
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </label>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <h4 className="text-xs font-bold text-emerge-navy">Social links</h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={youtube}
                  onChange={(e) => setYoutube(e.target.value)}
                  placeholder="YouTube link (https://…)"
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="GitHub link (https://…)"
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
                <input
                  type="text"
                  value={roblox}
                  onChange={(e) => setRoblox(e.target.value)}
                  placeholder="Roblox profile link (https://…)"
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
                <input
                  type="text"
                  value={xLink}
                  onChange={(e) => setXLink(e.target.value)}
                  placeholder="X link (https://…)"
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
                <input
                  type="text"
                  maxLength={40}
                  value={discord}
                  onChange={(e) => setDiscord(e.target.value)}
                  placeholder="Discord username"
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl blue-cta text-white text-xs sm:text-sm font-bold disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        )}

        {subTab === 'security' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-sm">
            {hasPassword && (
              <label className="block text-xs font-semibold text-slate-700">
                Current password
                <div className="mt-1">
                  <PasswordInput
                    required
                    autoComplete="current-password"
                    value={currentPwd}
                    onChange={setCurrentPwd}
                  />
                </div>
              </label>
            )}
            <label className="block text-xs font-semibold text-slate-700">
              New password (8+ characters)
              <div className="mt-1">
                <PasswordInput
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={newPwd}
                  onChange={setNewPwd}
                />
              </div>
            </label>
            {pwdError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {pwdError}
              </p>
            )}
            <button
              type="submit"
              disabled={savingPwd}
              className="px-5 py-2.5 rounded-xl blue-cta text-white text-xs sm:text-sm font-bold disabled:opacity-60"
            >
              {savingPwd ? 'Saving...' : hasPassword ? 'Save new password' : 'Set password'}
            </button>
          </form>
        )}

        {subTab === 'branding' && isStaff && (
          <div className="max-w-md space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-emerge-navy text-white">
              <img
                src={customLogo || LOGO_MARK}
                alt="Navbar emblem preview"
                className="w-12 h-12 object-contain rounded-lg"
              />
              <div>
                <p className="font-display font-bold text-sm">Current navbar emblem</p>
                <p className="text-xs text-slate-400">
                  {customLogo ? 'Using custom uploaded logo' : 'Using default geometric mark'}
                </p>
              </div>
            </div>

            <label className="block text-xs font-semibold text-slate-700">
              Upload transparent PNG
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoFile}
                className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-emerge-blue hover:file:bg-blue-100 cursor-pointer"
              />
            </label>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Or image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={logoUrlInput}
                  onChange={(e) => setLogoUrlInput(e.target.value)}
                  placeholder="https://.../emerge-logo.png"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleLogoUrl}
                  className="px-4 py-2 rounded-xl bg-emerge-blue text-white text-xs font-bold hover:bg-blue-700"
                >
                  Apply
                </button>
              </div>
            </div>

            {customLogo && (
              <button
                type="button"
                onClick={() => {
                  onSetCustomLogo('');
                  onToast('Reverted to default emblem.', 'info');
                }}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Reset to default emblem
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
