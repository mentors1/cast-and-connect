import { useState, useRef } from "react";
import { useAdmin } from "./admin-context";
import { Camera, Loader2 } from "lucide-react";

interface EditableImageProps {
  src: string;
  alt: string;
  onSave: (newUrl: string) => void;
  className?: string;
  overlayPosition?: "center" | "bottom-right";
}

export function EditableImage({
  src,
  alt,
  onSave,
  className = "",
  overlayPosition = "center",
}: EditableImageProps) {
  const { isAdmin } = useAdmin();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isAdmin) {
    return <img src={src} alt={alt} className={className} />;
  }

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        onSave(data.url);
      }
    } catch {
    } finally {
      setIsUploading(false);
    }
  };

  const positionClasses = overlayPosition === "center"
    ? "inset-0 flex items-center justify-center"
    : "bottom-4 left-4";

  return (
    <div className="relative group/img">
      <img src={src} alt={alt} className={className} />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
      <div
        className={`absolute ${positionClasses} z-20 opacity-0 group-hover/img:opacity-100 transition-opacity`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          disabled={isUploading}
          className="bg-primary hover:bg-primary/90 text-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2 text-sm font-medium transition-colors"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" />
              Change Photo
            </>
          )}
        </button>
      </div>
    </div>
  );
}
