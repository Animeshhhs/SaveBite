"use client";

import { useId, useState } from "react";
import { preparePhoto } from "@/lib/photo";

/** A button that opens the photo picker (or the camera on phones) and hands back a small JPEG. */
export default function PhotoInput({
  label,
  disabled = false,
  onPhoto,
  onError,
}: {
  label: string;
  disabled?: boolean;
  onPhoto: (photo: Blob) => void | Promise<void>;
  onError: (message: string) => void;
}) {
  const id = useId();
  const [working, setWorking] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Lets the same file be picked again after removing it
    e.target.value = "";
    if (!file) return;
    onError("");
    setWorking(true);
    try {
      await onPhoto(await preparePhoto(file));
    } catch (err) {
      onError(err instanceof Error ? err.message : "That photo couldn't be added.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <span className="photo-input">
      <input id={id} type="file" accept="image/*" className="sr-only" disabled={disabled || working} onChange={handleChange} />
      <label htmlFor={id} className="btn btn-secondary btn-sm">{working ? "Adding photo..." : label}</label>
    </span>
  );
}
