import { FormEvent, useState } from 'react';
import { ExternalLink, Image as ImageIcon, MessageSquare, Play, X } from 'lucide-react';
import { parseDevlogMedia, type ParsedMediaItem } from '../lib/utils';
import type { DevlogPost, TeamPresenceMember, User } from '../types';
import { AvatarCircle } from './SharedUI';

interface DevlogReaderModalProps {
  post: DevlogPost;
  currentUser: User | null;
  team: TeamPresenceMember[];
  votes: Record<string, Record<string, number>>;
  myVotes: Record<string, string>;
  onClose: () => void;
  onCastVote: (subject: string, choice: string) => void;
  onSubmitComment: (postId: string, text: string) => Promise<void>;
  onOpenTheatre: (items: ParsedMediaItem[], index: number) => void;
  onRequireAuth: () => void;
}

export function DevlogReaderModal({
  post,
  currentUser,
  team,
  votes,
  myVotes,
  onClose,
  onCastVote,
  onSubmitComment,
  onOpenTheatre,
  onRequireAuth,
}: DevlogReaderModalProps) {
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const bannerClass =
    post.theme === 'orange'
      ? 'bg-gradient-to-r from-emerge-orange to-amber-500'
      : post.theme === 'navy'
        ? 'bg-gradient-to-r from-emerge-navy to-emerge-slate'
        : 'bg-gradient-to-r from-emerge-blue to-emerge-cyan';

  const mediaItems = parseDevlogMedia(post);
  const theatreItems = mediaItems.filter((i) => i.type !== 'link');
  const firstVideoIdx = theatreItems.findIndex((i) => i.type === 'video');

  const pollTally = votes[`post:${post.id}`] || {};
  const pollTotal = post.poll
    ? post.poll.options.reduce((n, o) => n + (pollTally[o] || 0), 0)
    : 0;

  const comments = post.comments || [];

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onSubmitComment(post.id, trimmed);
      setCommentText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-emerge-navy overflow-y-auto">
      <div className="bg-white min-h-screen flex flex-col">
        <div className={`${bannerClass} text-white px-6 py-8 sm:py-10`}>
          <div className="max-w-4xl mx-auto relative">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close devlog reader"
              className="absolute top-0 right-0 w-9 h-9 rounded-lg bg-black/20 hover:bg-black/35 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-white/90 pr-12">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{post.date}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight mt-2 pr-12">
              {post.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mt-3">
              Posted by {post.author} ({post.authorRole || 'Emerge Labs'})
            </p>
          </div>
        </div>

        <div className="max-w-4xl w-full mx-auto px-6 py-8 sm:py-10 space-y-8 flex-1">
          {/* Media Preview & Buttons */}
          {mediaItems.length > 0 && (
            <div className="space-y-3">
              {firstVideoIdx > -1 && theatreItems[firstVideoIdx].yt && (
                <button
                  type="button"
                  onClick={() => onOpenTheatre(theatreItems, firstVideoIdx)}
                  aria-label="Open video in theatre mode"
                  className="relative block w-full aspect-video rounded-2xl overflow-hidden bg-black group"
                >
                  <img
                    src={`https://img.youtube.com/vi/${theatreItems[firstVideoIdx].yt}/hqdefault.jpg`}
                    alt={theatreItems[firstVideoIdx].label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85 group-hover:opacity-95 transition-opacity"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg">
                      <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                    </span>
                  </span>
                </button>
              )}

              <div className="flex flex-wrap gap-2">
                {mediaItems.map((item, idx) => {
                  if (item.type === 'link') {
                    return (
                      <a
                        key={`${item.url}-${idx}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </a>
                    );
                  }
                  const tIdx = theatreItems.indexOf(item);
                  return (
                    <button
                      key={`${item.url}-${idx}`}
                      type="button"
                      onClick={() => onOpenTheatre(theatreItems, tIdx)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors ${
                        item.type === 'video' ? 'bg-red-600 hover:bg-red-700' : 'blue-cta'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <Play className="w-3.5 h-3.5" fill="currentColor" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Poll */}
          {post.poll && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="font-display font-bold text-base text-emerge-navy mb-3">
                {post.poll.question}
              </h3>
              <div className="space-y-2">
                {post.poll.options.map((opt) => {
                  const count = pollTally[opt] || 0;
                  const pct = pollTotal ? Math.round((count * 100) / pollTotal) : 0;
                  const selected = myVotes[`post:${post.id}`] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onCastVote(`post:${post.id}`, opt)}
                      className={`relative w-full text-left px-4 py-3 rounded-xl border overflow-hidden bg-white text-sm font-semibold transition-colors ${
                        selected ? 'border-emerge-blue text-emerge-navy' : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="absolute inset-y-0 left-0 bg-emerge-blue/15"
                        style={{ width: `${pct}%` }}
                      />
                      <span className="relative flex justify-between gap-4">
                        <span>{opt}</span>
                        <span className="font-mono text-xs tabular-nums text-slate-600">
                          {pct}% · {count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 mt-3 tabular-nums">
                {pollTotal} total vote{pollTotal === 1 ? '' : 's'}
              </p>
            </div>
          )}

          {/* Body Copy */}
          <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line max-w-[70ch]">
            {post.content}
          </div>

          {/* Comments */}
          <div className="pt-8 border-t border-slate-200 space-y-5">
            <h3 className="font-display font-bold text-base text-emerge-navy inline-flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerge-blue" />
              <span className="tabular-nums">Comments ({comments.length})</span>
            </h3>

            {currentUser ? (
              <form onSubmit={handleComment} className="flex gap-3 items-start">
                <AvatarCircle
                  name={currentUser.name}
                  avatar={currentUser.avatar}
                  role={currentUser.role}
                  size="sm"
                />
                <div className="flex-1 rounded-2xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-emerge-blue overflow-hidden">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    required
                    maxLength={1000}
                    rows={2}
                    placeholder={`Add a comment as ${currentUser.name}...`}
                    className="w-full px-4 pt-3 text-sm text-emerge-navy resize-none focus:outline-none"
                  />
                  <div className="flex items-center justify-between px-4 pb-2.5">
                    <span className="text-[11px] text-slate-400">Up to 1000 characters</span>
                    <button
                      type="submit"
                      disabled={submitting || !commentText.trim()}
                      className="blue-cta text-white text-xs font-bold px-4 py-1.5 rounded-lg disabled:opacity-50"
                    >
                      {submitting ? 'Posting...' : 'Post'}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-sm text-slate-600">Sign in to join the conversation.</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequireAuth();
                  }}
                  className="px-4 py-2 rounded-xl bg-emerge-navy hover:bg-emerge-slate text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Sign in or sign up
                </button>
              </div>
            )}

            <div className="space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-400">No comments yet. Be the first to share feedback.</p>
              ) : (
                comments.map((c, idx) => {
                  const avatar = team.find((t) => t.name === c.author)?.avatar;
                  const roleLabel =
                    c.role === 'founder'
                      ? 'Founder'
                      : c.role === 'developer'
                        ? 'Developer'
                        : 'Member';
                  return (
                    <div key={`${c.author}-${c.time}-${idx}`} className="flex gap-3 items-start">
                      <AvatarCircle name={c.author} avatar={avatar} role={c.role} size="sm" />
                      <div className="flex-1 min-w-0 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                          <span className="font-bold text-emerge-navy">{c.author}</span>
                          <span className="text-slate-500">· {roleLabel}</span>
                          <span className="text-slate-400 ml-auto tabular-nums">{c.time}</span>
                        </div>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
