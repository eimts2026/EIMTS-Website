"use client";

import { useRef, useState } from "react";
import {
  acceptedSourceImageExtensions,
  uploadWebpImage,
} from "@/lib/image-upload";
import { createClient } from "@/lib/supabase/browser";
import { useMediaUpload } from "./MediaUploadForm";

type Props = {
  defaultUrl?: string | null;
  folder?: string;
  label?: string;
  hint?: string;
  fieldName?: string;
  onUrl?: (url: string) => void;
  required?: boolean;
};

export function ImageDropzone({
  defaultUrl,
  folder = "covers",
  label = "Job image",
  hint = "JPG, PNG or WebP — converted to an optimized WebP before upload.",
  fieldName = "image_url", onUrl, required,
}: Props) {
  const [url, setUrl] = useState(defaultUrl || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const mediaUpload = useMediaUpload();

  async function upload(file: File) {
    if (inFlight.current || (folder === "hero" && mediaUpload?.uploading)) return;
    setError("");
    setResult("");

    const supabase = createClient();
    if (!supabase) {
      setError("Connect the Supabase project before uploading images.");
      return;
    }

    inFlight.current = true;
    const completeUpload = mediaUpload?.beginUpload();
    setBusy(true);
    try {
      const uploaded = await uploadWebpImage({
        supabase,
        bucket: "job-media",
        folder,
        file,
      });
      setUrl(uploaded.url);
      onUrl?.(uploaded.url);
      setResult(
        `WebP ready — ${Math.max(1, Math.round(uploaded.storedBytes / 1024))} KB, ${uploaded.width} × ${uploaded.height}px.` +
          (folder === "hero" && uploaded.storedBytes > 1_000_000 ? " Over 1 MB. Consider a smaller image." : ""),
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The image could not be uploaded.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
      completeUpload?.();
    }
  }

  function pickFile() {
    if (!inFlight.current) inputRef.current?.click();
  }

  return (
    <div className="full dropzone-field">
      <span className="field-label">{label}</span>
      {/* Visually hidden but still validatable, so a required image blocks
          submission with the browser's own prompt instead of a server error. */}
      <input
        className="sr-only"
        tabIndex={-1}
        name={fieldName}
        value={url}
        onChange={() => {}}
        required={required}
      />
      {url ? (
        <div className="dropzone-preview">
          <img src={folder === "hero" && url.startsWith("/") ? (process.env.NEXT_PUBLIC_SITE_URL || "https://emeraldislemanpower.com") + url : url} alt={`${label} preview`} />
          <div className="dropzone-preview-actions">
            <button type="button" onClick={pickFile} disabled={busy}>
              {busy ? "Uploading…" : "Replace image"}
            </button>
            <button type="button" onClick={() => { setUrl(""); onUrl?.(""); setResult(""); }} disabled={busy}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`dropzone${dragOver ? " dragover" : ""}`}
          role="button"
          aria-disabled={busy}
          tabIndex={0}
          onClick={pickFile}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              pickFile();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const file = event.dataTransfer.files?.[0];
            if (file) void upload(file);
          }}
        >
          <strong>{busy ? "Uploading…" : "Drop an image here, or click to browse"}</strong>
          <small>{hint}</small>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={acceptedSourceImageExtensions}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
      {result && <p className="form-success">{result}</p>}
      {error && <p className="form-message">{error}</p>}
    </div>
  );
}
