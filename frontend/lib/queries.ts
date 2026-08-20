import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi, TaskQuery, Task } from './api';
import toast from 'react-hot-toast';

export function useTasks(query: TaskQuery) {
  return useQuery({
    queryKey: ['tasks', query],
    queryFn: () => tasksApi.list(query),
    placeholderData: (prev) => prev, // keep old page visible while new page loads
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksApi.get(id),
    enabled: !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => tasksApi.create(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created — confirmation email sent');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to create task'),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) => tasksApi.update(id, formData),
    onSuccess: (updated: Task) => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['task', updated._id] });
      toast.success(updated.status === 'done' ? 'Task marked done — email sent' : 'Task updated');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to update task'),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to delete task'),
  });
}
