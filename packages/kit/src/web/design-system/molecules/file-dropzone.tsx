import { Button as BaseButton } from "@base-ui/react/button";
import { useId, useRef, useState } from "react";

import { cn } from "../foundations/cn";
import { CloseIcon, SuccessIcon, UploadIcon } from "../foundations/icons";
import { Button } from "../primitives/button";
import { Icon } from "../primitives/icon";
import { IconButton } from "../primitives/icon-button";
import { Progress } from "../primitives/progress";

/** One file being sent: its progress (0–100, null while unknown) and how it ended. */
export type FileUpload = {
  id: string;
  name: string;
  progress: number | null;
  status: "uploading" | "done" | "error";
  /** What went wrong, in words the reader can act on ("Larger than 10 MB"). */
  error?: string;
};

type FileDropzoneProps = {
  /** What the files are for ("Attachments"). */
  label: string;
  /** What is accepted ("PDF or PNG, up to 10 MB"). */
  description: string;
  /** The input's accept list (".pdf,image/png"). */
  accept?: string;
  onFilesAdd: (files: Array<File>) => void;
  uploads: ReadonlyArray<FileUpload>;
  /** Stops an upload in progress, or removes a finished or failed one. */
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
};

/**
 * Adds files by dropping them or choosing them, then shows each upload with its progress and a way
 * to cancel, retry or remove it. The feature does the uploading and passes the progress back.
 */
export function FileDropzone({
  label,
  description,
  accept,
  onFilesAdd,
  uploads,
  onRemove,
  onRetry,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const descriptionId = useId();
  return (
    <div className="flex flex-col gap-3">
      <BaseButton
        aria-describedby={descriptionId}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          onFilesAdd([...event.dataTransfer.files]);
        }}
        className={cn(
          "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center select-none",
          "outline-accent-solid focus-visible:outline-2 focus-visible:outline-offset-2",
          isDragging ? "border-accent-solid bg-accent-subtle" : "border-control-off hover:bg-hover",
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-fill text-secondary-foreground">
          <Icon icon={UploadIcon} />
        </span>
        <span className="text-body font-medium">
          {isDragging ? `Drop to add to ${label}` : `Drop files or choose them`}
        </span>
        <span id={descriptionId} className="text-caption text-secondary-foreground">
          {description}
        </span>
      </BaseButton>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        aria-label={label}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          onFilesAdd([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      {uploads.length > 0 && (
        <ul aria-label={label} className="flex flex-col gap-3">
          {uploads.map((upload) => (
            <li key={upload.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                {upload.status === "uploading" ? (
                  <Progress label={upload.name} value={upload.progress} />
                ) : (
                  <div className="flex min-w-0 items-center gap-2 text-body">
                    {upload.status === "done" && (
                      <Icon icon={SuccessIcon} className="text-success-text" />
                    )}
                    <span title={upload.name} className="min-w-0 truncate font-medium">
                      {upload.name}
                    </span>
                    {upload.status === "error" && (
                      <span className="shrink-0 text-caption text-danger-text">
                        {upload.error ?? "Upload failed"}
                      </span>
                    )}
                  </div>
                )}
              </div>
              {upload.status === "error" && (
                <Button size="small" onClick={() => onRetry(upload.id)}>
                  Retry
                </Button>
              )}
              <IconButton
                icon={CloseIcon}
                label={
                  upload.status === "uploading"
                    ? `Cancel upload of ${upload.name}`
                    : `Remove ${upload.name}`
                }
                onClick={() => onRemove(upload.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
