import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { getTodayIso } from '../lib/utils';
import type { DevlogCategory, DevlogPost, DevlogTheme } from '../types';

export interface ComposerPayload {
  editId: string | null;
  title: string;
  category: DevlogCategory;
  theme: DevlogTheme;
  isoDate: string;
  summary: string;
  content: string;
  media: string[];
  poll: { question: string; options: string[] } | null;
}

interface DevlogComposerModalProps {
  editingPost: DevlogPost | null;
  onClose: () => void;
  onSubmit: (payload: ComposerPayload) => void;
}

export function DevlogComposerModal({ editingPost, onClose, onSubmit }: DevlogComposerModalProps) {
  const [title, setTitle] = useState(editingPost?.title || '');
  const [isoDate, setIsoDate] = useState(editingPost?.isoDate || getTodayIso());
  const [category, setCategory] = useState<DevlogCategory>(editingPost?.category || 'Engine');
  const [theme, setTheme] = useState<DevlogTheme>(editingPost?.theme || 'blue');
  const [summary, setSummary] = useState(editingPost?.summary || '');
  const [content, setContent] = useState(editingPost?.content || '');
  const [mediaText, setMediaText] = useState(([] as string[]).concat(editingPost?.media || []).join('\n'));
  const [pollQuestion, setPollQuestion] = useState(editingPost?.poll?.question || '');
  const [pollOptions, setPollOptions] = useState(editingPost?.poll?.options.join(', ') || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const media = mediaText
      .split(/\n+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 8);
    const opts = pollOptions
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 5);
    const q = pollQuestion.trim();
    const poll = q && opts.length >= 2 ? { question: q, options: opts } : null;

    onSubmit({
      editId: editingPost?.id || null,
      title: title.trim(),
      category,
      theme,
      isoDate,
      summary: summary.trim(),
      content: content.trim(),
      media,
      poll,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerge-navy/75 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-emerge-navy text-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg leading-tight">
              {editingPost ? 'Edit public devlog' : 'Publish public devlog'}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Immediately visible to all guests and community members
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs font-semibold text-slate-700">
              Date
              <input
                type="date"
                required
                value={isoDate}
                onChange={(e) => setIsoDate(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DevlogCategory)}
                className="mt-1 w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              >
                <option value="Engine">Engine</option>
                <option value="Gameplay">Gameplay</option>
                <option value="Art & Audio">Art & Audio</option>
                <option value="Studio News">Studio News</option>
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Header accent
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as DevlogTheme)}
                className="mt-1 w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              >
                <option value="blue">Electric Blue</option>
                <option value="orange">Vibrant Orange</option>
                <option value="navy">Deep Navy</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-slate-700">
            Devlog title
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Devlog #04: Dynamic Shaders & Parry Timing"
              className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Short summary
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One crisp sentence summarizing this milestone..."
              className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Full body
            <textarea
              rows={6}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full technical breakdown, patch notes, or studio update..."
              className="mt-1 w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            Media links (optional, one per line)
            <textarea
              rows={3}
              value={mediaText}
              onChange={(e) => setMediaText(e.target.value)}
              placeholder="Trailer | https://youtu.be/..."
              className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="block text-xs font-semibold text-slate-700">
              Poll question (optional)
              <input
                type="text"
                maxLength={120}
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="What should we polish next?"
                className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Poll options (comma-separated, 2–5)
              <input
                type="text"
                value={pollOptions}
                onChange={(e) => setPollOptions(e.target.value)}
                placeholder="Combat feel, Sound effects, Map lighting"
                className="mt-1 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
              />
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="orange-cta text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors"
            >
              {editingPost ? 'Save changes' : 'Publish to feed'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
