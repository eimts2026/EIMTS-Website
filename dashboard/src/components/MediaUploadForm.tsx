"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";

const UploadContext = createContext<{ uploading: boolean; beginUpload: () => () => void } | null>(null);

export function useMediaUpload() {
  return useContext(UploadContext);
}

export function MediaUploadForm({ action, children }: {
  action: (formData: FormData) => void | Promise<void>;
  children: ReactNode;
}) {
  const count = useRef(0);
  const [uploading, setUploading] = useState(false);

  function beginUpload() {
    count.current += 1;
    setUploading(true);
    return () => {
      count.current -= 1;
      setUploading(count.current > 0);
    };
  }

  return (
    <UploadContext.Provider value={{ uploading, beginUpload }}>
      <form className="editor-form" action={action} onSubmit={(event) => {
        if (count.current > 0) event.preventDefault();
      }}>
        {children}
      </form>
    </UploadContext.Provider>
  );
}
