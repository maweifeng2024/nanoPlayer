import { useEffect, useRef, useState } from "react";
import { iosLibraryCommand, type IOSEntry } from "./iosLibrary";

export function useIOSDirectory(sourceId: string | undefined, relativePath: string, revision: number, folders = false) {
  const [entries, setEntries] = useState<IOSEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const [retry, setRetry] = useState(0);
  const load = useRef<() => void>(() => {});
  const cancel = useRef<() => void>(() => {});
  useEffect(() => {
    setEntries([]); setMore(false); setError(""); setLoading(false);
    if (!sourceId) return;
    let active = true, pending = false, cursor: string | undefined;
    const release = (key?: string) => {
      if (key) void iosLibraryCommand("libraryCancelBrowse", { cursor: key }).catch(() => {});
    };
    const stop = () => { active = false; release(cursor); };
    cancel.current = () => { stop(); setLoading(false); setMore(false); setError("已取消加载"); };
    load.current = async () => {
      if (!active || pending) return;
      pending = true; setLoading(true);
      try {
        const page = await iosLibraryCommand<{entries: IOSEntry[]; cursor?: string}>("libraryBrowse", {
          sourceId, relativePath, kind: folders ? "foldersPage" : "page", cursor,
        });
        if (!active) { release(page.cursor); return; }
        cursor = page.cursor;
        setMore(!!cursor);
        setEntries(previous => [...previous, ...page.entries].sort((a,b) =>
          Number(b.directory) - Number(a.directory) || a.name.localeCompare(b.name, "zh", { numeric: true })));
      } catch (cause) {
        if (active) { setError(String(cause)); setMore(false); }
      } finally { pending = false; if (active) setLoading(false); }
    };
    load.current();
    return stop;
  }, [sourceId, relativePath, revision, retry, folders]);
  return { entries, loading, error, more, next: () => load.current(), cancel: () => cancel.current(), retry: () => setRetry(n => n+1) };
}
