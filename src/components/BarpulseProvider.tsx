"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast, Toaster } from "sonner";
import { initialState, reduceState, type Action, type State } from "@/lib/barpulse";

type Context = {
  state: State;
  dispatch: (action: Action) => void;
  light: boolean;
  toggleTheme: () => void;
};

const BarContext = createContext<Context | null>(null);

export function BarPulseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [light, setLight] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(false);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("barpulse-workspace-v1");
      if (saved) {
        const parsed = JSON.parse(saved) as State;
        if (
          Array.isArray(parsed.tags) &&
          Array.isArray(parsed.menu) &&
          Array.isArray(parsed.receipts) &&
          Array.isArray(parsed.activity) &&
          Array.isArray(parsed.returns)
        ) {
          setState(parsed);
        }
      }
      setLight(localStorage.getItem("barpulse-theme") === "light");
    } catch {
      /* A fresh demo remains available when browser storage is disabled. */
    }
    setReady(true);
  }, []);

  // Sync state to localStorage on update
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem("barpulse-workspace-v1", JSON.stringify(state));
        localStorage.setItem("barpulse-theme", light ? "light" : "dark");
      } catch {
        /* Keep the current session usable. */
      }
    }
  }, [state, light, ready]);

  // Apply light class to HTML root
  useEffect(() => {
    if (ready) {
      document.documentElement.classList.toggle("light", light);
    }
  }, [light, ready]);

  const dispatch = (action: Action) => {
    setState((current) => reduceState(current, action));
  };

  return (
    <BarContext.Provider
      value={{
        state,
        dispatch,
        light,
        toggleTheme: () => setLight((v) => !v),
      }}
    >
      {children}
      <Toaster theme={light ? "light" : "dark"} position="bottom-right" richColors />
    </BarContext.Provider>
  );
}

export function useBar() {
  const value = useContext(BarContext);
  if (!value) {
    throw new Error("useBar must be used within a BarPulseProvider");
  }
  return value;
}

export const notify = (message: string) => toast.success(message);

export const clock = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });