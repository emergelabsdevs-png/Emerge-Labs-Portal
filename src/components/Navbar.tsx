import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { LOGO_MARK } from '../lib/logo';
import type { MainTab, User } from '../types';
import { AvatarCircle } from './SharedUI';

interface NavbarProps {
  activeTab: MainTab;
  onSwitchTab: (tab: MainTab) => void;
  currentUser: User | null;
  customLogo: string;
  onResetLogo: () => void;
  pendingAppsCount: number;
  liveMeetingsCount: number;
  sfxOn: boolean;
  onToggleSfx: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

export function Navbar({
  activeTab,
  onSwitchTab,
  currentUser,
  customLogo,
  onResetLogo,
  pendingAppsCount,
  liveMeetingsCount,
  sfxOn,
  onToggleSfx,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const isStaff = currentUser && (currentUser.role === 'founder' || currentUser.role === 'developer');
  const isFounder = currentUser?.role === 'founder';

  const navItems: { id: MainTab; label: string; show: boolean; suffix?: string }[] = [
    { id: 'home', label: 'Home', show: true },
    { id: 'devlogs', label: 'Devlog', show: true },
    { id: 'roadmap', label: 'Request Access', show: true },
    {
      id: 'team',
      label: 'Team Hub',
      show: Boolean(currentUser),
      suffix:
        isStaff && (liveMeetingsCount > 0 || (isFounder && pendingAppsCount > 0))
          ? `${liveMeetingsCount > 0 ? `${liveMeetingsCount} live` : `${pendingAppsCount}`}`
          : undefined,
    },
  ];

  const roleLabel =
    currentUser?.role === 'founder'
      ? 'Founder'
      : currentUser?.role === 'developer'
        ? 'Developer'
        : 'Member';

  return (
    <header className="sticky top-0 z-40 bg-emerge-navy text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 md:gap-8 h-16">
          {/* Zone 1: Brand mark & wordmark */}
          <button
            type="button"
            onClick={() => onSwitchTab('devlogs')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerge-cyan rounded-lg"
          >
            <img
              src={customLogo || LOGO_MARK}
              alt="Emerge Labs"
              onError={() => {
                if (customLogo) onResetLogo();
              }}
              className="w-8 h-8 object-contain rounded-lg shrink-0"
            />
            <span className="font-display font-extrabold text-lg tracking-tight text-white">
              Emerge <span className="font-semibold text-emerge-cyan">Labs</span>
            </span>
          </button>

          {/* Zone 2: Primary nav links */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems
              .filter((i) => i.show)
              .map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSwitchTab(item.id)}
                    className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                      active ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.suffix && (
                      <span
                        className={`text-[11px] font-mono tabular-nums font-bold ${
                          liveMeetingsCount > 0 ? 'text-emerald-400' : 'text-emerge-amber'
                        }`}
                      >
                        ({item.suffix})
                      </span>
                    )}
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-emerge-cyan" />
                    )}
                  </button>
                );
              })}
          </nav>

          {/* Zone 3: Auth & sound toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
              title={sfxOn ? 'Sound on' : 'Sound muted'}
              className="w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
            >
              {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSwitchTab('team')}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <AvatarCircle
                    name={currentUser.name}
                    avatar={currentUser.avatar}
                    role={currentUser.role}
                    size="xs"
                  />
                  <span className="hidden sm:inline text-xs font-semibold text-white max-w-[120px] truncate">
                    {currentUser.name}
                  </span>
                  <span className="hidden lg:inline text-[11px] text-slate-400">
                    · {roleLabel}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="w-9 h-9 rounded-lg text-slate-300 hover:text-red-300 hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="orange-cta text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
          {navItems
            .filter((i) => i.show)
            .map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'bg-emerge-blue text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.suffix ? ` (${item.suffix})` : ''}
                </button>
              );
            })}
        </nav>
      </div>
    </header>
  );
}
