"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { useMediaUpload } from "./MediaUploadForm";
import { ImageDropzone } from "./ImageDropzone";

type Props = { defaultUrl?: string | null };

export function HeroMediaField({ defaultUrl }: Props) {
  const [url, setUrl] = useState(defaultUrl || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaUpload = useMediaUpload();
  const motion = /\.(gif|mp4|webm)(?:[?#]|$)/i.test(url);

  async function upload(file: File) {
    const extensions: Record<string, string> = { "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm" };
    const extension = extensions[file.type];
    if (!extension || file.size > 25 * 1024 * 1024) {
      setError("Choose a GIF, MP4 or WebM file up to 25 MB.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("Connect Supabase before uploading hero media.");
      return;
    }
    setBusy(true);
    setError("");
    const complete = mediaUpload?.beginUpload();
    try {
      const path = `hero/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("hero-media").upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      setUrl(supabase.storage.from("hero-media").getPublicUrl(path).data.publicUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setBusy(false);
      complete?.();
    }
  }

  return (
    <div className="full">
      <ImageDropzone defaultUrl={motion ? "" : url} folder="hero" label="Background image" hint="JPG, PNG or WebP. Use the motion upload below for animated media." required={!motion} />
      <label className="full">
        Animated GIF or video (optional)
        <input ref={inputRef} type="file" accept="image/gif,video/mp4,video/webm" disabled={busy}
          onChange={event => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} />
      </label>
      {motion && <div className="dropzone-preview">
        {url.match(/\.gif(?:[?#]|$)/i) ? <img src={url} alt="Animated hero preview" /> : <video src={url} controls muted playsInline />}
        <button type="button" onClick={() => setUrl("")}>Remove animation</button>
      </div>}
      <input type="hidden" name="motion_url" value={motion ? url : ""} />
      {error && <p className="form-message">{error}</p>}
    </div>
  );
}
