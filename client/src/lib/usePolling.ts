import { useEffect, useRef } from "react";

/** Runs a function every few seconds while the browser tab is visible. */
export function usePolling(callback: () => void, intervalMs: number, enabled = true): void {
    const saved = useRef(callback);

    useEffect(() => {
        saved.current = callback;
    }, [callback]);

    useEffect(() => {
        if (!enabled) return;
        const run = () => {
            if (document.visibilityState === "visible") saved.current();
        };
        const timer = window.setInterval(run, intervalMs);
        document.addEventListener("visibilitychange", run);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", run);
        };
    }, [intervalMs, enabled]);
}