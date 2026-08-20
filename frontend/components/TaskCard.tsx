'use client';

import { Task } from '@/lib/api';
import { useDeleteTask, useUpdateTask } from '@/lib/queries';

const statusColors: Record<string, string> = {
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-700',
  done: 'bg-emerald-100 text-emerald-700',
};

const priorityColors: Record<string, string> = {
  low: 'bg-blue-50 text-blue-600',
  medium: 'bg-orange-50 text-orange-600',
  high: 'bg-red-50 text-red-600',
};

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, onEdit }: Props) {
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();

  function toggleDone() {
    const formData = new FormData();
    formData.append('status', task.status === 'done' ? 'todo' : 'done');
    updateTask.mutate({ id: task._id, formData });
  }

  function handleDelete() {
    if (confirm(`Delete "${task.title}"?`)) {
      deleteTask.mutate(task._id);
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-900">{task.title}</h3>
          {task.description && <p className="text-sm text-slate-500 mt-1">{task.description}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[task.status]}`}>
            {task.status.replace('_', ' ')}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
        {task.dueDate && <span>📅 Due {new Date(task.dueDate).toLocaleDateString()}</span>}
        {task.location && <span>📍 {task.location}</span>}
        {task.weather?.available && (
          <span>
            🌦️ {Math.round(task.weather.temperature ?? 0)}°C, {task.weather.description}
          </span>
        )}
      </div>

      {task.attachments?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {task.attachments.map((a, i) => (
            <a
              key={i}
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-indigo-600 underline"
            >
              📎 {a.fileName}
            </a>
          ))}
        </div>
      )}

      <div className="flex gap-3 pt-1 border-t border-slate-100 mt-1">
        <button onClick={toggleDone} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">
          {task.status === 'done' ? 'Mark as todo' : 'Mark as done'}
        </button>
        <button onClick={() => onEdit(task)} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
          Edit
        </button>
        <button onClick={handleDelete} className="text-xs font-medium text-red-600 hover:text-red-700">
          Delete
        </button>
      </div>
    </div>
  );
}
