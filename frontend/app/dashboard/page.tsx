'use client';

import { useState } from 'react';
import { useTasks } from '@/lib/queries';
import { Task, TaskPriority, TaskStatus } from '@/lib/api';
import { TaskCard } from '@/components/TaskCard';
import { TaskForm } from '@/components/TaskForm';
import { Pagination } from '@/components/Pagination';

export default function DashboardPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data, isLoading, isError, error } = useTasks({
    page,
    limit: 6,
    status: status || undefined,
    priority: priority || undefined,
    search: search || undefined,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  function openCreate() {
    setEditingTask(null);
    setShowForm(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-slate-900">Your tasks</h2>
        <button
          onClick={openCreate}
          className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
        >
          + New task
        </button>
      </div>

      {showForm && (
        <TaskForm initialTask={editingTask} onDone={closeForm} onCancel={closeForm} />
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <input
          placeholder="Search by title..."
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[160px]"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as TaskStatus | '');
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value as TaskPriority | '');
            setPage(1);
          }}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {isLoading && <p className="text-slate-500 text-sm">Loading tasks...</p>}
      {isError && (
        <p className="text-red-500 text-sm">
          Failed to load tasks: {(error as any)?.response?.data?.message || 'Unknown error'}
        </p>
      )}
      {!isLoading && !isError && data?.data.length === 0 && (
        <p className="text-slate-500 text-sm">No tasks yet — create your first one above.</p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {data?.data.map((task) => (
          <TaskCard key={task._id} task={task} onEdit={openEdit} />
        ))}
      </div>

      {data && (
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
