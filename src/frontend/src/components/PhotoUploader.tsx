import { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { ExternalBlob } from '../backend';

interface PhotoUploaderProps {
  photo: ExternalBlob | null;
  onPhotoChange: (photo: ExternalBlob | null) => void;
}

export function PhotoUploader({ photo, onPhotoChange }: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Please select a JPEG, PNG, or WebP image');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be less than 10MB');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      onPhotoChange(blob);
      setImageError(false);
    } catch (error) {
      console.error('Failed to upload photo:', error);
      alert('Failed to upload photo. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemove = () => {
    onPhotoChange(null);
    setImageError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const photoUrl = photo && !imageError ? photo.getDirectURL() : null;

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {photoUrl ? (
        <div className="relative group">
          <div className="aspect-video rounded-xl overflow-hidden bg-muted/30 border border-border/50">
            <img
              src={photoUrl}
              alt="Uploaded"
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          </div>
          <button
            onClick={handleRemove}
            className="absolute top-3 right-3 p-2 bg-destructive text-destructive-foreground rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full aspect-video rounded-xl border-2 border-dashed border-border/50 hover:border-primary/50 bg-muted/20 hover:bg-muted/30 transition-all flex flex-col items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <div className="text-sm text-muted-foreground">
                Uploading... {uploadProgress}%
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-medium mb-1">Click to upload a photo</p>
                <p className="text-sm text-muted-foreground">JPEG, PNG, or WebP (max 10MB)</p>
              </div>
            </>
          )}
        </button>
      )}
    </div>
  );
}
