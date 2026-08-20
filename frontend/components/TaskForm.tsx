'use client';

import { useEffect, useState } from 'react';
import { Task, TaskPriority, TaskStatus, toTaskFormData, weatherApi } from '@/lib/api';
import { useCreateTask, useUpdateTask } from '@/lib/queries';

interface Props {
  initialTask?: Task | null;
  onDone: () => void;
  onCancel: () => void;
}

export function TaskForm({ initialTask, onDone, onCancel }: Props) {
  const isEditing = !!initialTask;
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status || 'todo');
  const [priority, setPriority] = useState<TaskPriority>(initialTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ? initialTask.dueDate.slice(0, 10) : '');
  const [location, setLocation] = useState(initialTask?.location || '');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [weatherPreview, setWeatherPreview] = useState<string | null>(null);

  // Live weather preview as the user types a location (debounced).
  useEffect(() => {
    if (!location || location.length < 2) {
      setWeatherPreview(null);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        const w = await weatherApi.preview(location);
        setWeatherPreview(
          w.available ? `${Math.round(w.temperature)}°C, ${w.description}` : 'Location not found',
        );
      } catch {
        setWeatherPreview(null);
      }
    }, 600);
    return () => clearTimeout(handle);
  }, [location]);

  function validate() {
    const e: Record<string, string> = {};
    if (title.trim().length < 1) e.title = 'Title is required';
    if (title.length > 200) e.title = 'Title is too long';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;

    const formData = toTaskFormData(
      { title, description, status, priority, dueDate, location },
      file,
    );

    if (isEditing && initialTask) {
      await updateTask.mutateAsync({ id: initialTask._id, formData });
    } else {
      await createTask.mutateAsync(formData);
    }
    onDone();
  }

  const saving = createTask.isPending || updateTask.isPending;

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
      <h2 className="font-semibold text-lg text-slate-900">{isEditing ? 'Edit task' : 'New task'}</h2>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
        <input
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
          <select
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Due date</label>
          <input
            type="date"
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Location (for weather)</label>
          <input
            placeholder="e.g. London"
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          {weatherPreview && <p className="text-xs text-slate-500 mt-1">☁️ {weatherPreview}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Attachment</label>
        <input
          type="file"
          className="w-full text-sm"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        {initialTask?.attachments?.length ? (
          <p className="text-xs text-slate-500 mt-1">
            Existing: {initialTask.attachments.map((a) => a.fileName).join(', ')} (uploading a new file adds another)
          </p>
        ) : null}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          disabled={saving}
          className="bg-indigo-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Create task'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-slate-600 px-4 py-2 font-medium hover:text-slate-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
