// Run the single-threaded encoder off the UI thread, only for motion uploads.
importScripts("/encoder/ffmpeg-core.js");
self.onmessage = async ({ data: file }) => {
  try {
    const core = await createFFmpegCore({
      wasmBinary: await (await fetch("/encoder/ffmpeg-core.wasm")).arrayBuffer(),
    });
    core.FS.writeFile("input", new Uint8Array(await file.arrayBuffer()));
    for (const quality of ["24", "29", "33"]) {
      core.reset();
      const code = core.exec("-i", "input", "-map", "0:v:0", "-an", "-map_metadata", "-1",
        "-vf", "scale=w='min(iw,1280)':h='min(ih,720)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
        "-fpsmax", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", quality,
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "banner.mp4");
      if (code) throw new Error("Cannot encode this file. Try another GIF or video.");
      const bytes = core.FS.readFile("banner.mp4");
      // Leave room for base64 overhead in the site's 2 MB fetch cache.
      if (bytes.length <= 1400000) {
        self.postMessage({ blob: new Blob([bytes], { type: "video/mp4" }) });
        return;
      }
    }
    throw new Error("This animation is still too large. Choose a shorter clip.");
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
