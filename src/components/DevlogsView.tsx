import { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUp,
  MessageSquare,
  Pencil,
  PenLine,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  DevlogCategory,
  DevlogPost,
  DevlogTheme,
  MainTab,
  TeamPresenceMember,
  User,
} from '../types';
import { AvatarCircle, SocialLinksRow } from './SharedUI';

interface DevlogsViewProps {
  devlogs: DevlogPost[];
  loading: boolean;
  users: User[];
  team: TeamPresenceMember[];
  currentUser: User | null;
  quote: [string, string];
  activeCategory: 'All' | DevlogCategory;
  onCategoryChange: (cat: 'All' | DevlogCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  hasPendingApplication: boolean;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenVetting: () => void;
  onOpenComposer: (editPost?: DevlogPost) => void;
  onOpenReader: (postId: string) => void;
  onToggleLike: (postId: string) => void;
  onDeleteDevlog: (postId: string) => void;
  onSwitchTab: (tab: MainTab) => void;
}

const CATEGORIES: ('All' | DevlogCategory)[] = [
  'All',
  'Engine',
  'Gameplay',
  'Art & Audio',
  'Studio News',
];

function themeAccentBar(theme: DevlogTheme): string {
  if (theme === 'orange') return 'bg-gradient-to-r from-emerge-orange to-amber-500';
  if (theme === 'navy') return 'bg-gradient-to-r from-emerge-navy to-emerge-slate';
  return 'bg-gradient-to-r from-emerge-blue to-emerge-cyan';
}

function themeLabelColor(theme: DevlogTheme): string {
  if (theme === 'orange') return 'text-emerge-orange';
  if (theme === 'navy') return 'text-emerge-navy';
  return 'text-emerge-blue';
}

export function DevlogsView({
  devlogs,
  loading,
  users,
  team,
  currentUser,
  quote,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  hasPendingApplication,
  onOpenAuth,
  onOpenVetting,
  onOpenComposer,
  onOpenReader,
  onToggleLike,
  onDeleteDevlog,
  onSwitchTab,
}: DevlogsViewProps) {
  const isStaff = currentUser && (currentUser.role === 'founder' || currentUser.role === 'developer');
  const staffCount = users.filter((u) => u.role !== 'member').length;
  const totalLikes = devlogs.reduce((acc, d) => acc + (d.likes || 0), 0);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return devlogs.filter((post) => {
      const matchesCat = activeCategory === 'All' || post.category === activeCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [devlogs, activeCategory, searchQuery]);

  return (
    <section>
      {/* Hero Banner */}
      <div className="bg-emerge-navy text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-slate-400">
                Open Public Devlogs · No Discord required
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mt-2"
                style={{ textWrap: 'balance' }}
              >
                Transparent progress from{' '}
                <span className="brand-gradient-text">Emerge Labs</span>.
              </h1>
              <p className="mt-3 text-emerge-amber text-sm italic">
                “{quote[0]}” — {quote[1]}
              </p>

              {/* Team Presence */}
              {team.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-white/10">
                  {team.map((member) => (
                    <div
                      key={member.name}
                      className="inline-flex items-center gap-2 text-xs text-slate-200"
                    >
                      <div className="relative">
                        <AvatarCircle name={member.name} avatar={member.avatar} size="xs" />
                        <span
                          title={member.online ? 'Online' : 'Offline'}
                          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-emerge-navy ${
                            member.online ? 'bg-emerald-400' : 'bg-slate-500'
                          }`}
                        />
                      </div>
                      <span className="font-semibold text-white">{member.name}</span>
                      <span className="text-slate-400">
                        {member.online ? 'Online' : 'Offline'}
                      </span>
                      <SocialLinksRow socials={member.socials} dark />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {!currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="orange-cta text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Verify email to comment & apply
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchTab('roadmap')}
                      className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Request Access
                    </button>
                  </>
                ) : isStaff ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenComposer()}
                      className="orange-cta text-white font-bold text-sm px-5 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <PenLine className="w-4 h-4" />
                      <span>Publish devlog</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchTab('team')}
                      className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Open Team Hub
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onOpenVetting}
                      className="orange-cta text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap"
                    >
                      {hasPendingApplication
                        ? 'Developer request pending'
                        : 'Apply for developer access'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchTab('team')}
                      className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Manage Account
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Minimal Studio Counters */}
            <div className="grid grid-cols-3 border border-white/10 rounded-xl divide-x divide-white/10 bg-white/[0.03] shrink-0 lg:min-w-[330px]">
              <div className="px-5 py-4 text-center">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {loading ? '—' : devlogs.length}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Public logs</div>
              </div>
              <div className="px-5 py-4 text-center">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-emerge-cyan tabular-nums">
                  {loading ? '—' : staffCount}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Core devs</div>
              </div>
              <div className="px-5 py-4 text-center">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-emerge-amber tabular-nums">
                  {loading ? '—' : totalLikes}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Upvotes</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Feed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-emerge-navy shadow-xs'
                      : 'text-slate-600 hover:text-emerge-navy'
                  }`}
                >
                  {cat === 'All' ? 'All updates' : cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search devlogs..."
              aria-label="Search devlogs"
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-emerge-navy placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerge-blue"
            />
          </div>
        </div>

        {/* Feed States */}
        {loading && devlogs.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 p-6 h-56 animate-pulse"
              >
                <div className="h-3 w-28 bg-slate-200 rounded mb-4" />
                <div className="h-6 w-3/4 bg-slate-200 rounded mb-3" />
                <div className="h-4 w-full bg-slate-100 rounded mb-2" />
                <div className="h-4 w-2/3 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 px-6">
            <h3 className="font-display font-bold text-lg text-emerge-navy">
              {devlogs.length ? 'No matching devlogs found' : 'No devlog entries published yet.'}
            </h3>
            {devlogs.length > 0 && (
              <>
                <p className="text-sm text-slate-500 mt-1">
                  Try clearing your search query or switching category filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('All');
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-emerge-blue text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  Reset filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((post) => {
              const commentCount = post.comments?.length || 0;
              const hasLiked = Boolean(
                currentUser && Array.isArray(post.likedBy) && post.likedBy.includes(currentUser.id)
              );

              return (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                >
                  <div className={`h-1.5 w-full ${themeAccentBar(post.theme)}`} />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 min-w-0">
                        <span className={`font-semibold ${themeLabelColor(post.theme)}`}>
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{post.date}</span>
                      </div>
                      {isStaff && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenComposer(post)}
                            aria-label="Edit devlog"
                            title="Edit devlog"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerge-blue hover:bg-slate-100 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDevlog(post.id)}
                            aria-label="Delete devlog"
                            title="Delete devlog"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h3
                      onClick={() => onOpenReader(post.id)}
                      className="font-display font-bold text-lg sm:text-xl text-emerge-navy hover:text-emerge-blue transition-colors cursor-pointer leading-snug mt-3"
                    >
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {post.summary}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <AvatarCircle name={post.author} size="xs" />
                          <div className="text-xs leading-tight truncate">
                            <span className="font-semibold text-emerge-navy">{post.author}</span>
                            <span className="text-slate-400 ml-1.5">
                              · {post.authorRole || 'Emerge Labs Team'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleLike(post.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold tabular-nums inline-flex items-center gap-1 transition-colors ${
                              hasLiked
                                ? 'bg-orange-100 text-emerge-orange'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                            }`}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                            <span>{post.likes}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenReader(post.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-slate-600 text-xs font-semibold tabular-nums inline-flex items-center gap-1 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{commentCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenReader(post.id)}
                            className="pl-2 text-xs font-bold text-emerge-blue hover:text-emerge-navy inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <span>Read</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
