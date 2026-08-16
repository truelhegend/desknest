"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { UploadButton } from "@/components/reviews/uploadthing-button";
import { UPLOADTHING_LIMITS } from "@/lib/constants";

type ReviewImageUploaderProps = {
  value: string[];
  onChange: (images: string[]) => void;
  disabled?: boolean;
};

export function ReviewImageUploader({ value, onChange, disabled }: ReviewImageUploaderProps) {
  const [uploadthingReady, setUploadthingReady] = useState<boolean | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((cfg) => setUploadthingReady(Boolean(cfg.uploadthing)))
      .catch(() => setUploadthingReady(false));
  }, []);

  const maxReached = value.length >= UPLOADTHING_LIMITS.imageCount;

  const removeImage = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleLocalUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = UPLOADTHING_LIMITS.imageCount - value.length;
    const selected = Array.from(files).slice(0, remaining);

    setUploading(true);
    try {
      for (const file of selected) {
        if (!UPLOADTHING_LIMITS.acceptedTypes.includes(file.type)) {
          toast.error(`"${file.name}" is not a supported image type.`);
          continue;
        }
        if (file.size > UPLOADTHING_LIMITS.maxFileSizeMB * 1024 * 1024) {
          toast.error(`"${file.name}" is larger than ${UPLOADTHING_LIMITS.maxFileSizeMB}MB.`);
          continue;
        }
        const dataUrl = await readAsDataUrl(file);
        onChange([...value, dataUrl]);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const pickFiles = () => {
    if (maxReached) {
      toast.error(`You can upload up to ${UPLOADTHING_LIMITS.imageCount} images.`);
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {value.map((img, i) => (
          <div key={i} className="group relative h-20 w-20 overflow-hidden rounded-xl border">
            <Image
              src={img}
              alt={`Review image ${i + 1}`}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              aria-label={`Remove image ${i + 1}`}
              onClick={() => removeImage(i)}
              className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ))}

        {!maxReached && uploadthingReady !== null && (
          <div className="flex items-center">
            {uploadthingReady ? (
              <UploadButton
                endpoint="reviewImage"
                disabled={disabled || uploading}
                onClientUploadComplete={(res) => {
                  const urls = (res ?? []).map((r) => r.url);
                  onChange([...value, ...urls]);
                  toast.success("Photo uploaded");
                }}
                onUploadError={(error) => {
                  toast.error(error?.message ?? "Upload failed");
                }}
                content={{
                  button({ isUploading }) {
                    return isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    );
                  },
                  allowedContent() {
                    return "";
                  },
                }}
                appearance={{
                  button:
                    "flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input text-muted-foreground transition-colors hover:border-[hsl(var(--brand-pink))] hover:bg-secondary",
                }}
              />
            ) : (
              <button
                type="button"
                onClick={pickFiles}
                disabled={disabled || uploading}
                className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input text-muted-foreground transition-colors hover:border-[hsl(var(--brand-pink))] hover:bg-secondary disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ImagePlus className="h-5 w-5" />
                )}
                <span className="text-[10px] font-medium">Add photo</span>
              </button>
            )}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(e) => handleLocalUpload(e.target.files)}
      />

      <p className="text-xs text-muted-foreground">
        {value.length}/{UPLOADTHING_LIMITS.imageCount} photos · up to {UPLOADTHING_LIMITS.maxFileSizeMB}MB
        each
        {uploadthingReady === false && " · Demo mode stores images locally"}
      </p>
    </div>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

