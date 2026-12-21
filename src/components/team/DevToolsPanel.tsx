import { FormEvent, useState } from 'react';
import { ExternalLink, Play, Trash2, X } from 'lucide-react';
import { getTodayIso, normalizeUrl, uid, ytId } from '../../lib/utils';
import type { DevToolsState, ToastType, User } from '../../types';

interface DevToolsPanelProps {
  devtools: DevToolsState;
  currentUser: User;
  onSaveDevTools: (next: DevToolsState, toastMsg?: string) => void;
  onToast: (message: string, type?: ToastType) => void;
}

type ToolSubTab = 'todos' | 'schedules' | 'links';

export function DevToolsPanel({
  devtools,
  currentUser,
  onSaveDevTools,
  onToast,
}: DevToolsPanelProps) {
  const [subTab, setSubTab] = useState<ToolSubTab>('todos');
  const [todoText, setTodoText] = useState('');
  const [schedTitle, setSchedTitle] = useState('');
  const [schedDate, setSchedDate] = useState(getTodayIso());
  const [schedTime, setSchedTime] = useState('');
  const [schedScope, setSchedScope] = useState<'team' | 'personal'>('team');
  const [schedFilter, setSchedFilter] = useState<'all' | 'team' | 'personal'>('all');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');

  const myTodos = devtools.todos.filter((t) => t.owner === currentUser.id);
  const visibleSchedules = devtools.schedules
    .filter((s) => s.scope === 'team' || s.owner === currentUser.id)
    .filter((s) => schedFilter === 'all' || s.scope === schedFilter)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));

  const canDelete = (owner: string) => owner === currentUser.id || currentUser.role === 'founder';

  const handleAddTodo = (e: FormEvent) => {
    e.preventDefault();
    const text = todoText.trim();
    if (!text) return;
    onSaveDevTools({
      ...devtools,
      todos: [{ id: uid(), text, done: false, owner: currentUser.id }, ...devtools.todos],
    });
    setTodoText('');
  };

  const toggleTodo = (id: string) => {
    onSaveDevTools({
      ...devtools,
      todos: devtools.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    });
  };

  const removeTodo = (id: string) => {
    onSaveDevTools({
      ...devtools,
      todos: devtools.todos.filter((t) => t.id !== id),
    });
  };

  const handleAddSchedule = (e: FormEvent) => {
    e.preventDefault();
    const title = schedTitle.trim();
    if (!title || !schedDate) return;
    onSaveDevTools(
      {
        ...devtools,
        schedules: [
          ...devtools.schedules,
          {
            id: uid(),
            title,
            date: schedDate,
            time: schedTime,
            scope: schedScope,
            owner: currentUser.id,
            by: currentUser.name,
          },
        ],
      },
      'Schedule item added.'
    );
    setSchedTitle('');
    setSchedTime('');
  };

  const removeSchedule = (id: string) => {
    onSaveDevTools({
      ...devtools,
      schedules: devtools.schedules.filter((s) => s.id !== id),
    });
  };

  const handleAddLink = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(linkUrl);
    if (!normalized) {
      onToast('Enter a valid URL (e.g., https://youtube.com/...).', 'error');
      return;
    }
    const yt = ytId(normalized);
    let fallbackHost = 'Link';
    try {
      fallbackHost = new URL(normalized).hostname;
    } catch {
      // ignore
    }
    onSaveDevTools(
      {
        ...devtools,
        links: [
          ...devtools.links,
          {
            id: uid(),
            url: yt ? `https://www.youtube.com/watch?v=${yt}` : normalized,
            yt: Boolean(yt),
            title: linkTitle.trim() || (yt ? 'Watch video' : fallbackHost),
            owner: currentUser.id,
          },
        ],
      },
      'Link button added.'
    );
    setLinkUrl('');
    setLinkTitle('');
  };

  const removeLink = (id: string) => {
    onSaveDevTools({
      ...devtools,
      links: devtools.links.filter((l) => l.id !== id),
    });
  };

  const tabs: { id: ToolSubTab; label: string; count: number }[] = [
    { id: 'todos', label: 'My to-do list', count: myTodos.length },
    { id: 'schedules', label: 'Schedules', count: visibleSchedules.length },
    { id: 'links', label: 'Dev links & YouTube', count: devtools.links.length },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
        <h3 className="font-display font-bold text-lg text-emerge-navy">Developer tools</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Personal to-dos, shared or private schedule milestones, and quick resource links.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              subTab === tab.id
                ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
                : 'text-slate-600 hover:text-emerge-navy border border-transparent'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[11px] tabular-nums text-slate-400">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        {subTab === 'todos' && (
          <div className="max-w-2xl space-y-4">
            <form onSubmit={handleAddTodo} className="flex gap-2">
              <input
                type="text"
                required
                maxLength={120}
                value={todoText}
                onChange={(e) => setTodoText(e.target.value)}
                placeholder="Add a personal to-do..."
                className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl blue-cta text-white text-xs font-bold whitespace-nowrap"
              >
                Add
              </button>
            </form>

            {myTodos.length === 0 ? (
              <p className="text-sm text-slate-400 py-6">Nothing on your to-do list yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {myTodos.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-3 px-4 py-3 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleTodo(t.id)}
                      className="w-4 h-4 accent-emerge-blue cursor-pointer"
                    />
                    <span
                      className={`flex-1 text-sm ${
                        t.done ? 'line-through text-slate-400' : 'text-emerge-navy'
                      }`}
                    >
                      {t.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTodo(t.id)}
                      aria-label="Remove to-do"
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {subTab === 'schedules' && (
          <div className="space-y-5">
            <form
              onSubmit={handleAddSchedule}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 max-w-4xl"
            >
              <input
                type="text"
                required
                maxLength={80}
                value={schedTitle}
                onChange={(e) => setSchedTitle(e.target.value)}
                placeholder="Milestone or event title..."
                className="sm:col-span-5 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
              />
              <input
                type="date"
                required
                value={schedDate}
                onChange={(e) => setSchedDate(e.target.value)}
                className="sm:col-span-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
              <input
                type="time"
                value={schedTime}
                onChange={(e) => setSchedTime(e.target.value)}
                className="sm:col-span-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
              <select
                value={schedScope}
                onChange={(e) => setSchedScope(e.target.value as 'team' | 'personal')}
                className="sm:col-span-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                <option value="team">Team</option>
                <option value="personal">Mine</option>
              </select>
              <button
                type="submit"
                className="sm:col-span-1 rounded-xl blue-cta text-white text-xs font-bold py-2.5 px-3"
              >
                Add
              </button>
            </form>

            <div className="flex items-center gap-1.5 text-xs">
              {(['all', 'team', 'personal'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSchedFilter(f)}
                  className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                    schedFilter === f
                      ? 'bg-emerge-navy text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'team' ? 'Team schedule' : 'My schedule'}
                </button>
              ))}
            </div>

            {visibleSchedules.length === 0 ? (
              <p className="text-sm text-slate-400 py-4">No schedule items.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-w-4xl">
                {visibleSchedules.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 py-3 bg-white text-sm"
                  >
                    <span
                      className={`text-xs font-bold shrink-0 w-12 ${
                        s.scope === 'team' ? 'text-emerge-blue' : 'text-emerge-orange'
                      }`}
                    >
                      {s.scope === 'team' ? 'Team' : 'Mine'}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-600 shrink-0">
                      {s.date}
                      {s.time ? ` · ${s.time}` : ''}
                    </span>
                    <span className="flex-1 font-medium text-emerge-navy truncate">{s.title}</span>
                    {s.by && <span className="text-xs text-slate-400 hidden md:inline">{s.by}</span>}
                    {canDelete(s.owner) && (
                      <button
                        type="button"
                        onClick={() => removeSchedule(s.id)}
                        aria-label="Remove schedule item"
                        className="text-slate-400 hover:text-red-500 p-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {subTab === 'links' && (
          <div className="space-y-5 max-w-3xl">
            <form onSubmit={handleAddLink} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://youtube.com/... or any dev link"
                className="sm:col-span-6 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
              />
              <input
                type="text"
                maxLength={40}
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Button label (optional)"
                className="sm:col-span-4 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-xl blue-cta text-white text-xs font-bold py-2.5 px-3 whitespace-nowrap"
              >
                Add button
              </button>
            </form>

            {devtools.links.length === 0 ? (
              <p className="text-sm text-slate-400 py-4">No links saved yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {devtools.links.map((l) => (
                  <span
                    key={l.id}
                    className={`inline-flex items-center rounded-xl overflow-hidden text-white text-xs font-bold ${
                      l.yt ? 'bg-red-600' : 'blue-cta'
                    }`}
                  >
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 hover:bg-black/10 transition-colors"
                    >
                      {l.yt ? (
                        <Play className="w-3 h-3" fill="currentColor" />
                      ) : (
                        <ExternalLink className="w-3 h-3" />
                      )}
                      <span>{l.title}</span>
                    </a>
                    {canDelete(l.owner) && (
                      <button
                        type="button"
                        onClick={() => removeLink(l.id)}
                        aria-label={`Remove ${l.title}`}
                        className="px-2 py-2.5 hover:bg-black/15 transition-colors border-l border-white/20"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
