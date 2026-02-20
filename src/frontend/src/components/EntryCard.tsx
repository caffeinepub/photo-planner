import { useNavigate } from '@tanstack/react-router';
import { Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import type { Entry } from '../backend';
import { useDeleteEntry } from '../hooks/useEntries';
import { useState } from 'react';

interface EntryCardProps {
  entry: Entry;
}

export function EntryCard({ entry }: EntryCardProps) {
  const navigate = useNavigate();
  const deleteEntry = useDeleteEntry();
  const [imageError, setImageError] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this entry?')) {
      deleteEntry.mutate(entry.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate({ to: '/edit/$entryId', params: { entryId: entry.id } });
  };

  const photoUrl = entry.photo && !imageError ? entry.photo.getDirectURL() : null;

  return (
    <div
      className="group bg-card border border-border/50 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer hover:border-primary/30"
      onClick={handleEdit}
    >
      {photoUrl ? (
        <div className="aspect-[4/3] overflow-hidden bg-muted/30">
          <img
            src={photoUrl}
            alt="Entry"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-gradient-to-br from-muted/30 to-muted/10 flex items-center justify-center">
          <ImageIcon className="w-12 h-12 text-muted-foreground/30" />
        </div>
      )}

      <div className="p-5">
        <p className="text-foreground/90 line-clamp-3 mb-4 leading-relaxed">
          {entry.content || 'No content'}
        </p>

        <div className="flex items-center gap-2 pt-3 border-t border-border/30">
          <button
            onClick={handleEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-foreground/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteEntry.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-foreground/70 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
