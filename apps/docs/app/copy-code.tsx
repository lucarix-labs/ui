"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "@lucarix/icons";

export function CopyCode({
  code,
  label = "TSX",
}: {
  code: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");
  const pre = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(""), 2500);
    return () => window.clearTimeout(timeout);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      if (pre.current) {
        pre.current.focus();
        window.getSelection()?.selectAllChildren(pre.current);
      }
      setStatus("Select and copy");
    }
  }
  return (
    <div className="code-block">
      <div>
        <span>{label}</span>
        <button type="button" onClick={copy} aria-live="polite">
          {status === "Copied" ? (
            <Check size={15} />
          ) : (
            <svg
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="6" y="6" width="11" height="11" rx="2" />
              <path d="M3 13V4a1 1 0 0 1 1-1h9" />
            </svg>
          )}
          {status || "Copy code"}
        </button>
      </div>
      <pre tabIndex={0} ref={pre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
