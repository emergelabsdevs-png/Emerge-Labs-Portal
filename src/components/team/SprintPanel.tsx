import { FormEvent, useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import type { SprintTask, TaskStatus, User } from '../../types';

interface SprintPanelProps {
  tasks: SprintTask[];
  staffUsers: User[];
  onSaveTasks: (next: SprintTask[], toastMsg?: string) => void;
}

type SprintViewMode = 'board' | 'list';

const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Done'];

export function SprintPanel({ tasks, staffUsers, onSaveTasks }: SprintPanelProps) {
  const [viewMode, setViewMode] = useState<SprintViewMode>('board');
  const [newTitle, setNewTitle] = useState('');
  const [assignee, setAssignee] = useState(staffUsers[0]?.email || '');
  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  const effectiveAssignee = assignee || staffUsers[0]?.email || '';

  const doneCount = tasks.filter((t) => t.status === 'Done').length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tasks.filter((t) => {
      const matchSearch =
        !q || t.title.toLowerCase().includes(q) || t.assignee.toLowerCase().includes(q);
      const matchAssignee = assigneeFilter === 'All' || t.assignee === assigneeFilter;
      return matchSearch && matchAssignee;
    });
  }, [tasks, search, assigneeFilter]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const item: SprintTask = {
      id: 'tk-' + Date.now(),
      title,
      assignee: effectiveAssignee,
      status: 'To Do',
    };
    onSaveTasks([item, ...tasks], 'Sprint task added.');
    setNewTitle('');
  };

  const setStatus = (id: string, status: TaskStatus) => {
    onSaveTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const cycleStatus = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const nextStatus = STATUSES[(STATUSES.indexOf(task.status) + 1) % STATUSES.length];
    setStatus(id, nextStatus);
  };

  const deleteTask = (id: string) => {
    onSaveTasks(tasks.filter((t) => t.id !== id));
  };

  const statusColor = (status: TaskStatus) => {
    if (status === 'Done') return 'text-emerald-700';
    if (status === 'In Progress') return 'text-emerge-orange';
    return 'text-slate-600';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-emerge-navy">
            Sprint plans & task board
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {doneCount} of {tasks.length} deliverables completed ({pct}%)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full blue-cta transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'board' ? 'bg-white text-emerge-navy shadow-xs' : 'text-slate-600'
              }`}
            >
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'list' ? 'bg-white text-emerge-navy shadow-xs' : 'text-slate-600'
              }`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleAdd}
        className="px-5 sm:px-6 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          required
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a new sprint deliverable..."
          className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
        />
        <select
          value={effectiveAssignee}
          onChange={(e) => setAssignee(e.target.value)}
          aria-label="Assignee"
          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
        >
          {staffUsers.map((u) => (
            <option key={u.id} value={u.email}>
              {u.name || u.email} ({u.email})
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="blue-cta text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add task</span>
        </button>
      </form>

      {/* Filter Bar */}
      <div className="px-5 sm:px-6 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tasks..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
          />
        </div>
        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label="Filter by assignee"
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
        >
          <option value="All">All assignees</option>
          {staffUsers.map((u) => (
            <option key={u.id} value={u.email}>
              {u.email}
            </option>
          ))}
        </select>
      </div>

      {/* Board View */}
      {viewMode === 'board' ? (
        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {STATUSES.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col);
            return (
              <div key={col} className="space-y-2.5">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200">
                  <span className={`text-xs font-bold ${statusColor(col)}`}>{col}</span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No tasks in {col}</p>
                ) : (
                  colTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            t.status === 'Done' ? 'line-through text-slate-400' : 'text-emerge-navy'
                          }`}
                        >
                          {t.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteTask(t.id)}
                          aria-label="Delete task"
                          className="text-slate-300 hover:text-red-500 p-0.5 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 truncate">{t.assignee}</span>
                        <button
                          type="button"
                          onClick={() => cycleStatus(t.id)}
                          className="text-emerge-blue hover:underline font-semibold whitespace-nowrap shrink-0"
                        >
                          {t.status === 'To Do'
                            ? 'Start'
                            : t.status === 'In Progress'
                              ? 'Mark done'
                              : 'Reset'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="overflow-x-auto">
          {filteredTasks.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-10">No sprint tasks yet.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50/50">
                  <th className="py-3 pl-6 pr-3 font-semibold w-10">Done</th>
                  <th className="py-3 px-3 font-semibold">Deliverable</th>
                  <th className="py-3 px-3 font-semibold">Assignee</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 pl-3 pr-6 font-semibold text-right w-14"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTasks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pl-6 pr-3">
                      <button
                        type="button"
                        onClick={() => setStatus(t.id, t.status === 'Done' ? 'To Do' : 'Done')}
                        aria-label={t.status === 'Done' ? 'Mark incomplete' : 'Mark done'}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                          t.status === 'Done'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 text-transparent hover:border-emerge-blue'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td
                      className={`py-3 px-3 font-semibold ${
                        t.status === 'Done' ? 'line-through text-slate-400' : 'text-emerge-navy'
                      }`}
                    >
                      {t.title}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500">{t.assignee}</td>
                    <td className="py-3 px-3">
                      <select
                        value={t.status}
                        onChange={(e) => setStatus(t.id, e.target.value as TaskStatus)}
                        aria-label={`Status for ${t.title}`}
                        className={`bg-transparent text-xs font-semibold focus:outline-none cursor-pointer ${statusColor(t.status)}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="text-emerge-navy">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => deleteTask(t.id)}
                        aria-label="Delete task"
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
