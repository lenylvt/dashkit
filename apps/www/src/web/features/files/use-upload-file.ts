import { useMutation } from "@tanstack/react-query";

import { useToast } from "@/web/design-system/primitives/toast";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { errorMessage } from "@/web/dashkit/resources/api-error";
import { api } from "@/web/lib/api";
import type { StoredFile } from "@/shared/files";

/**
 * Uploads one file to the workspace's storage (R2). Not optimistic: the server names the file;
 * show progress on the control meanwhile (FileDropzone, Button status). Fails with a toast that
 * says why ("Files can be 10 MB at most") and retries.
 */
export function useUploadFile({ onUploaded }: { onUploaded?: (file: StoredFile) => void } = {}) {
  const toast = useToast();

  const mutation = useMutation({
    mutationFn: (file: File) => readResponse(api.api.files.$post({ form: { file } })),
    onSuccess: (stored) => onUploaded?.(stored),
    onError: (error, file) => {
      toast.show({
        title: `Couldn’t upload “${file.name}”`,
        description: errorMessage(error),
        type: "error",
        action: { label: "Retry", onClick: () => mutation.mutate(file) },
      });
    },
  });

  return mutation;
}

/** Where a stored file is served, for an <img src>, a link or a download. */
export function fileUrl(id: string) {
  return `/api/files/${encodeURIComponent(id)}`;
}
