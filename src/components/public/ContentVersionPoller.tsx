"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function ContentVersionPoller({
  initialVersion,
}: {
  initialVersion: number;
}) {
  const router = useRouter();
  const versionRef = useRef(initialVersion);

  useEffect(() => {
    versionRef.current = initialVersion;
  }, [initialVersion]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    async function checkVersion() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/content-version", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: number };
        if (
          typeof data.version === "number" &&
          data.version !== versionRef.current
        ) {
          versionRef.current = data.version;
          router.refresh();
        }
      } catch {
        // Ignore transient network errors during background poll
      }
    }

    function startPolling() {
      if (timer) clearInterval(timer);
      timer = setInterval(checkVersion, 10000);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkVersion();
        startPolling();
      } else if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [router]);

  return null;
}
