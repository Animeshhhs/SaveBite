"use client";

import { useState, useCallback, useEffect } from "react";

export default function ReadAloud({ targetId = "main-content" }: { targetId?: string }) {
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  // clean up if the component unmounts while speaking
  useEffect(() => {
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const toggle = () => {
    if (speaking) {
      stop();
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) return;

    // grab text content, strip extra whitespace
    const text = el.innerText.replace(/\s+/g, " ").trim();
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  return (
    <button
      onClick={toggle}
      aria-label={speaking ? "Stop reading aloud" : "Read page aloud"}
      title={speaking ? "Stop reading" : "Read page aloud"}
      className="read-aloud-btn"
    >
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {speaking ? (
          <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" />
        ) : (
          <>
            <path d="M3 8v4h3l4 3.5v-11L6 8H3z" />
            <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15.3 5.2a6.8 6.8 0 0 1 0 9.6" />
          </>
        )}
      </svg>
    </button>
  );
}
