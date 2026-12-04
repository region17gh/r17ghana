import { useEffect, useState } from "react";
import { randomToken } from "@/lib/ask";

const KEY = "r17-ask-device-v1";
export interface AskDevice { receipt: string; voter: string; supported: string[] }

function read(): AskDevice {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as AskDevice | null;
    if (saved?.receipt && saved.voter) return { ...saved, supported: saved.supported ?? [] };
  } catch { /* fall through to a fresh device id */ }
  const fresh = { receipt: randomToken(), voter: randomToken(), supported: [] };
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

/** Private browser-held ids: the receipt lets a guest withdraw permissions, the voter id limits support. */
export function useAskDevice() {
  const [device, setDevice] = useState<AskDevice | null>(null);
  useEffect(() => { setDevice(read()); }, []);
  function markSupported(id: string) {
    setDevice((d) => {
      if (!d) return d;
      const next = { ...d, supported: [...new Set([...d.supported, id])] };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }
  return { device, markSupported };
}