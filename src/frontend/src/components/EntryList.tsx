import { useNavigate } from '@tanstack/react-router';
import { Plus, Loader2 } from 'lucide-react';
import { useGetAllEntries } from '../hooks/useEntries';
import { EntryCard } from './EntryCard';

export function EntryList() {
  const navigate = useNavigate();
  const { data: entries, isLoading } = useGetAllEntries();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Your Entries</h1>
          <p className="text-muted-foreground text-lg">
            {entries?.length === 0
              ? 'Start your journey by creating your first entry'
              : `${entries?.length} ${entries?.length === 1 ? 'entry' : 'entries'}`}
          </p>
        </div>
        <button
          onClick={() => navigate({ to: '/new' })}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl font-medium"
        >
          <Plus className="w-5 h-5" />
          New Entry
        </button>
      </div>

      {entries?.length === 0 ? (
        <div className="text-center py-20 px-4">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted/50 flex items-center justify-center">
            <Plus className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground mb-3">No entries yet</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Create your first planner entry to get started. Add text, photos, and memories.
          </p>
          <button
            onClick={() => navigate({ to: '/new' })}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl font-medium"
          >
            <Plus className="w-5 h-5" />
            Create First Entry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries?.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
