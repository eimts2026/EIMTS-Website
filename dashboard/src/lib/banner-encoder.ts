export async function encodeBanner(file: File): Promise<Blob> {
  const worker = new Worker("/banner-encoder.js");
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<Blob>((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Encoding timed out. Choose a shorter clip.")), 180000);
      worker.onerror = () => reject(new Error("Could not load the banner encoder. Refresh and retry."));
      worker.onmessage = ({ data }) => data.error ? reject(new Error(data.error)) : resolve(data.blob);
      worker.postMessage(file);
    });
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
}
