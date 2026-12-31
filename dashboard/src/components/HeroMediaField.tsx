"use client";

import { useState } from "react";
import { decodeHero } from "../../../shared/hero-framing";
import { HeroFraming } from "./HeroFraming";
import { encodeBanner } from "@/lib/banner-encoder";
import { createClient } from "@/lib/supabase/browser";
import { useMediaUpload } from "./MediaUploadForm";
import { ImageDropzone } from "./ImageDropzone";

type Props = { defaultUrl?: string | null };

export function HeroMediaField({ defaultUrl }: Props) {
  const initial = decodeHero(defaultUrl || "");
  const [url, setUrl] = useState(initial.url);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const mediaUpload = useMediaUpload();
  const motion = /\.(gif|mp4|webm)(?:[?#]|$)/i.test(url);

  async function upload(file: File) {
    setStatus("");
    if (!["image/gif", "video/mp4", "video/webm"].includes(file.type) || !file.size || file.size > 25 * 1024 * 1024) {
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
      setStatus("Optimizing animation on this device…");
      const encoded = await encodeBanner(file);
      setStatus("Uploading optimized banner…");
      const path = `hero/optimized-${crypto.randomUUID()}.mp4`;
      const { error: uploadError } = await supabase.storage.from("hero-media").upload(path, encoded, {
        contentType: encoded.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      setStatus(`Original ${(file.size / 1e6).toFixed(2)} MB · Optimized ${(encoded.size / 1e6).toFixed(2)} MB${encoded.size > 1000000 ? " · Over 1 MB. Consider a shorter clip." : ""}`);
      setUrl(supabase.storage.from("hero-media").getPublicUrl(path).data.publicUrl);
    } catch (caught) {
      setStatus("");
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setBusy(false);
      complete?.();
    }
  }

  return (
    <div className="full">
      {!motion && <ImageDropzone onUrl={setUrl} defaultUrl={url} folder="hero" label="Background image" hint="JPG, PNG or WebP. Use the motion upload below for animated media." required />}
      {!motion && url && <HeroFraming key={url} url={url} legacy={url === initial.url && !initial.framing} initial={url === initial.url ? initial.framing : undefined} />}
      <label className="full">
        Animated GIF or video (up to 25 MB, converted to silent MP4)
        <input type="file" accept="image/gif,video/mp4,video/webm" disabled={busy || mediaUpload?.uploading}
          onChange={event => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} />
      </label>
      <small role="status">{status}</small>
      {motion && <div className="dropzone-preview">
        {url.match(/\.gif(?:[?#]|$)/i) ? <img src={url} alt="Animated hero preview" /> : <video src={url} controls muted playsInline />}
        <button type="button" disabled={busy} onClick={() => { setUrl(""); setStatus(""); }}>Remove animation</button>
      </div>}
      <input type="hidden" name="motion_url" value={motion ? url : ""} />
      {error && <p className="form-message">{error}</p>}
    </div>
  );
}
