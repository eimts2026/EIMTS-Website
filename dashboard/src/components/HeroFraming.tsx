"use client";

import { useEffect, useRef, useState } from "react";
import { center, cropAt, cropStyle, defaults, frames, type Crop, type Framing } from "../../../shared/hero-framing";
import { ImageDropzone } from "./ImageDropzone";
import "./HeroFraming.css";

const clamp = (n: number) => Math.round(Math.max(0, Math.min(100, n)));

export function HeroFraming({ url, initial, legacy }: { url: string; legacy?: boolean; initial?: Framing }) {
  const [settings, save] = useState(initial ?? defaults);
  const [index, select] = useState(1);
  const [overlay, show] = useState(true);
  const [dimensions, measure] = useState([0, 0]);
  const [copy, update] = useState<Record<string, string>>({});
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ left: number; top: number; start: Crop } | null>(null);
  const [name, w, h, target] = frames[index];
  const portrait = index < 3 && !!settings.mobile;
  const source = portrait ? settings.mobile : url.startsWith("/") ?
    (process.env.NEXT_PUBLIC_SITE_URL || "https://emeraldislemanpower.com") + url : url;
  const focus = portrait ? settings.portrait : settings.focus;
  const untouched = legacy && settings === defaults;
  const crop = untouched && index < 2 ? { ...center, x: 68 } : cropAt(settings, index);
  const [width, height] = dimensions;
  const pixels = Math.round(Math.min(width, height * w / h) / crop.zoom);

  useEffect(() => {
    const form = root.current?.closest("form");
    if (!form) return;
    function sync(event?: Event) {
      if (event && !["title", "copy", "kicker", "cta_label", "cta2_label"].includes((event.target as HTMLInputElement).name)) return;
      const values = new FormData(form!);
      update(Object.fromEntries(["title","copy","kicker","cta_label","cta2_label"].map(key => [key, String(values.get(key) || "")])));
    }
    sync();
    form.addEventListener("input", sync);
    return () => form.removeEventListener("input", sync);
  }, []);

  function adjust(change: Partial<Crop>) {
    save({ ...settings, overrides: { ...settings.overrides, [index]: { ...crop, ...change } } });
  }

  function reset() {
    const overrides = { ...settings.overrides };
    delete overrides[index];
    save({ ...settings, overrides });
  }

  return <div className="hero-editor" ref={root}>
    <input type="hidden" name="framing" value={untouched ? "" : JSON.stringify(settings)} />
    <h3>Responsive framing</h3>
    <p>Tap the subject in the original to set the focus for all automatic crops using this image.</p>
    <button className="hero-focus" type="button" aria-label="Set focal point" onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      const point = event.detail ? { x: clamp(100 * (event.clientX - rect.left) / rect.width),
        y: clamp(100 * (event.clientY - rect.top) / rect.height), zoom: 1 } : center;
      save({ ...settings, [portrait ? "portrait" : "focus"]: point });
    }}>
      <img key={source} src={source} alt="Full image" onLoad={event => measure([event.currentTarget.naturalWidth, event.currentTarget.naturalHeight])} />
      <i style={{ left: focus.x + "%", top: focus.y + "%" }} />
    </button>
    <div className="hero-frames">
      {frames.map(([label, a, b], i) => <button type="button" key={label} aria-pressed={index === i} onClick={() => select(i)}>
        {label} <b>{a}:{b}</b>{settings.overrides[i] && " •"}
      </button>)}
    </div>
    <div className="hero-stage">
      <div className="hero-screen" style={{ aspectRatio: w + "/" + h, width: "min(100%, " + 410*w/h + "px)" }}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { left: event.clientX, top: event.clientY, start: crop };
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onPointerMove={event => {
          if (!drag.current || !width) return;
          const { left, top, start } = drag.current;
          const rect = event.currentTarget.getBoundingClientRect();
          const scale = Math.max(rect.width / width, rect.height / height) * start.zoom;
          const dx = width * scale - rect.width, dy = height * scale - rect.height;
          adjust({ x: dx > 1 ? clamp(start.x - 100 * (event.clientX-left)/dx) : start.x,
            y: dy > 1 ? clamp(start.y - 100 * (event.clientY-top)/dy) : start.y });
        }}>
        <img draggable={false} src={source} alt={name + " crop"} style={cropStyle(crop)} />
        {overlay && <div className={"hero-guide" + (index < 2 ? " narrow" : "")}>
          <small>{copy.kicker}</small><strong>{copy.title}</strong>{copy.copy}
          <div><span>{copy.cta_label || "Browse jobs"}</span><span>{copy.cta2_label || "For Clients"}</span></div>
          <small>1K Google reviews</small>
        </div>}
      </div>
    </div>
    <div className="hero-tools">
      <b>{name} · {settings.overrides[index] ? "Custom" : "Automatic"}</b>
      <button type="button" aria-pressed={overlay} onClick={() => show(!overlay)}>{overlay ? "Hide" : "Show"} text guide</button>
      <button type="button" onClick={reset}>Reset crop</button>
    </div>
    <p>Drag the preview or use the sliders to adjust only this ratio. Text placement is approximate.</p>
    {(["zoom","x","y"] as const).map(key => <label key={key}>
      {{zoom:"Zoom",x:"Horizontal",y:"Vertical"}[key]}
      <input type="range" min={key === "zoom" ? 1 : 0} max={key === "zoom" ? 3 : 100}
        step={key === "zoom" ? 0.01 : 1} value={crop[key]} onChange={e => adjust({ [key]: Number(e.target.value) })} />
      <output>{crop[key]}{key === "zoom" ? "×" : "%"}</output>
    </label>)}
    {pixels > 0 && pixels < target && <p role="status">This crop has {pixels}px of usable width. Aim for {target}px for a sharper {name.toLowerCase()} image.</p>}
    <ImageDropzone fieldName="portrait_url" folder="hero" defaultUrl={settings.mobile} label="Portrait image (optional)"
      hint="Used on phones and tablets in portrait. Try a 1080 × 2400 WebP, JPG or PNG."
      onUrl={mobile => {
        const overrides = { ...settings.overrides };
        for (let i = 0; i < 3; i++) delete overrides[i];
        save({ ...settings, mobile, portrait: center, overrides });
        select(1);
      }} />
  </div>;
}

