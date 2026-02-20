import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Entry, ExternalBlob } from '../backend';

export function useGetAllEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<Entry[]>({
    queryKey: ['entries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEntry(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Entry>({
    queryKey: ['entry', id],
    queryFn: async () => {
      if (!actor || !id) throw new Error('Actor or ID not available');
      return actor.getEntry(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useAddEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, content, photo }: { id: string; content: string; photo: ExternalBlob | null }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addEntry(id, content);
      if (photo) {
        await actor.addPhotoToEntry(id, photo);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
    },
  });
}

export function useEditEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, content, photo }: { id: string; content: string; photo: ExternalBlob | null }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.editEntry(id, content);
      if (photo) {
        await actor.addPhotoToEntry(id, photo);
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
      queryClient.invalidateQueries({ queryKey: ['entry', variables.id] });
    },
  });
}

export function useDeleteEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteEntry(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
    },
  });
}
