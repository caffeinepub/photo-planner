import { useState, useEffect } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { useGetEntry, useAddEntry, useEditEntry } from '../hooks/useEntries';
import { PhotoUploader } from './PhotoUploader';
import type { ExternalBlob } from '../backend';

export function EntryEditor() {
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const entryId = (params as { entryId?: string }).entryId;
  const isEditing = !!entryId;

  const [content, setContent] = useState('');
  const [photo, setPhoto] = useState<ExternalBlob | null>(null);
  const [generatedId] = useState(() => `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  const { data: existingEntry, isLoading: isLoadingEntry } = useGetEntry(entryId || '');
  const addEntry = useAddEntry();
  const editEntry = useEditEntry();

  useEffect(() => {
    if (existingEntry) {
      setContent(existingEntry.content);
      if (existingEntry.photo) {
        setPhoto(existingEntry.photo);
      }
    }
  }, [existingEntry]);

  const handleSave = async () => {
    if (!content.trim()) {
      alert('Please add some content to your entry');
      return;
    }

    try {
      if (isEditing && entryId) {
        await editEntry.mutateAsync({ id: entryId, content, photo });
      } else {
        await addEntry.mutateAsync({ id: generatedId, content, photo });
      }
      navigate({ to: '/' });
    } catch (error) {
      console.error('Failed to save entry:', error);
      alert('Failed to save entry. Please try again.');
    }
  };

  const isSaving = addEntry.isPending || editEntry.isPending;

  if (isEditing && isLoadingEntry) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to entries
        </button>
        <h1 className="text-4xl font-bold text-foreground">
          {isEditing ? 'Edit Entry' : 'New Entry'}
        </h1>
      </div>

      <div className="bg-card border border-border/50 rounded-2xl p-8 shadow-lg space-y-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">Your thoughts</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts, plans, or memories here..."
            className="w-full min-h-[300px] px-4 py-3 bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-3">Add a photo</label>
          <PhotoUploader photo={photo} onPhotoChange={setPhoto} />
        </div>

        <div className="flex items-center gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={isSaving || !content.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Entry
              </>
            )}
          </button>
          <button
            onClick={() => navigate({ to: '/' })}
            disabled={isSaving}
            className="px-6 py-3 text-foreground/70 hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors font-medium disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
