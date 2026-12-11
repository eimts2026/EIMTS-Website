"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { useMediaUpload } from "./MediaUploadForm";

type SubmitButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label: string;
  pendingLabel?: string;
};

export function SubmitButton({ label, pendingLabel = "Saving…", className = "primary-button", disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const uploading = !!useMediaUpload()?.uploading;
  const currentLabel = pending ? pendingLabel : uploading ? "Wait for image upload" : label;
  return (
    <button
      aria-label={currentLabel}
      {...props}
      className={`${className}${pending ? " action-pending" : ""}`}
      type="submit"
      disabled={disabled || pending || uploading}
      aria-busy={pending}
    >
      {pending && <span className="action-spinner" aria-hidden="true" />}
      <span role="status" aria-live="polite">{currentLabel}</span>
    </button>
  );
}
