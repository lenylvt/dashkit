import { useEffect, useState } from "react";

import { FileDropzone } from "@/web/design-system/molecules/file-dropzone";
import type { FileUpload } from "@/web/design-system/molecules/file-dropzone";

// Stands in for a network upload: each tick moves every running upload a step forward.
const TICK_MS = 300;
const STEP = 12;
// Files over this size fail, so the error and its retry show too.
const MAX_BYTES = 10_000_000;

/** Choose or drop files: each uploads with a progress bar, and can be cancelled or retried. */
export function UploadsDemo() {
  const [uploads, setUploads] = useState<Array<FileUpload>>([
    { id: "brief", name: "Launch brief.pdf", progress: null, status: "done" },
    {
      id: "video",
      name: "Product video.mov",
      progress: null,
      status: "error",
      error: "Larger than 10 MB",
    },
  ]);
  const isRunning = uploads.some((upload) => upload.status === "uploading");

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => {
      setUploads((previous) =>
        previous.map((upload) => {
          if (upload.status !== "uploading") {
            return upload;
          }
          const progress = (upload.progress ?? 0) + STEP;
          return progress >= 100
            ? { ...upload, progress: 100, status: "done" }
            : { ...upload, progress };
        }),
      );
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return (
    <FileDropzone
      label="Attachments"
      description="PDF or images, up to 10 MB each."
      accept=".pdf,image/*"
      uploads={uploads}
      onFilesAdd={(files) =>
        setUploads((previous) => [
          ...previous,
          ...files.map((picked, index): FileUpload =>
            picked.size > MAX_BYTES
              ? {
                  id: `${picked.name}-${Date.now()}-${index}`,
                  name: picked.name,
                  progress: null,
                  status: "error",
                  error: "Larger than 10 MB",
                }
              : {
                  id: `${picked.name}-${Date.now()}-${index}`,
                  name: picked.name,
                  progress: 0,
                  status: "uploading",
                },
          ),
        ])
      }
      onRemove={(id) => setUploads((previous) => previous.filter((upload) => upload.id !== id))}
      onRetry={(id) =>
        setUploads((previous) =>
          previous.map((upload) =>
            upload.id === id
              ? { ...upload, progress: 0, status: "uploading", error: undefined }
              : upload,
          ),
        )
      }
    />
  );
}
