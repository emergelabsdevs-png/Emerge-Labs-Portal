import { ExternalLink, Gamepad2, Github, MessageSquare, Youtube } from 'lucide-react';
import { safeUrl } from '../lib/utils';
import type { SocialLinks, UserRole } from '../types';

interface AvatarCircleProps {
  name: string;
  avatar?: string | null;
  role?: UserRole;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function AvatarCircle({ name, avatar, role, size = 'sm' }: AvatarCircleProps) {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
  };
  const bg =
    role === 'founder'
      ? 'orange-cta'
      : role === 'developer'
        ? 'bg-emerald-600'
        : 'blue-cta';

  return (
    <div
      className={`${sizes[size]} ${bg} rounded-full text-white font-bold flex items-center justify-center overflow-hidden shrink-0 select-none`}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={name || 'Avatar'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        (name || '?').charAt(0).toUpperCase()
      )}
    </div>
  );
}

interface SocialLinksRowProps {
  socials?: SocialLinks | null;
  dark?: boolean;
}

export function SocialLinksRow({ socials, dark = false }: SocialLinksRowProps) {
  if (!socials) return null;
  const linkClass = dark
    ? 'text-slate-300 hover:text-white transition-colors'
    : 'text-slate-500 hover:text-emerge-blue transition-colors';

  const items: { key: keyof SocialLinks; label: string; icon: typeof Youtube }[] = [
    { key: 'youtube', label: 'YouTube', icon: Youtube },
    { key: 'github', label: 'GitHub', icon: Github },
    { key: 'roblox', label: 'Roblox', icon: Gamepad2 },
    { key: 'x', label: 'X', icon: ExternalLink },
  ];

  const links = items.filter(({ key }) => safeUrl(socials[key]));
  if (!links.length && !socials.discord) return null;

  return (
    <span className="inline-flex items-center gap-2">
      {links.map(({ key, label, icon: Icon }) => {
        const href = safeUrl(socials[key])!;
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={linkClass}
          >
            <Icon className="w-3.5 h-3.5" />
          </a>
        );
      })}
      {socials.discord && (
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
            dark ? 'text-slate-300' : 'text-slate-500'
          }`}
          title={`Discord: ${socials.discord}`}
        >
          <MessageSquare className="w-3 h-3" />
          <span>{socials.discord}</span>
        </span>
      )}
    </span>
  );
}
