import { useEffect, useMemo, useRef, useState } from "react";
import {
  readText,
  writeText,
} from "@tauri-apps/plugin-clipboard-manager";

type ClipboardItem = {
  id: string;
  text: string;
  pinned: boolean;
  createdAt: number;
};

const STORAGE_KEY = "clipboard-history";

function loadHistory(): ClipboardItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function App() {
  const [items, setItems] = useState<ClipboardItem[]>(loadHistory);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const lastClipboardText = useRef("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    async function checkClipboard() {
      try {
        const text = await readText();

        const normalizedText = text?.trim();

        if (
          !normalizedText ||
          normalizedText === lastClipboardText.current
        ) {
          return;
        }

        lastClipboardText.current = normalizedText;

        setItems((currentItems) => {
          const existingItem = currentItems.find(
            (item) => item.text === normalizedText,
          );

          const newItem: ClipboardItem = existingItem
            ? {
              ...existingItem,
              createdAt: Date.now(),
            }
            : {
              id: createId(),
              text: normalizedText,
              pinned: false,
              createdAt: Date.now(),
            };

          return [
            newItem,
            ...currentItems.filter(
              (item) => item.text !== normalizedText,
            ),
          ].slice(0, 100);
        });
      } catch (error) {
        console.error("Could not read clipboard:", error);
      }
    }

    void checkClipboard();

    const interval = window.setInterval(() => {
      void checkClipboard();
    }, 750);

    return () => window.clearInterval(interval);
  }, []);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...items]
      .filter((item) => item.text.toLowerCase().includes(query))
      .sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return Number(b.pinned) - Number(a.pinned);
        }

        return b.createdAt - a.createdAt;
      });
  }, [items, search]);

  async function copyItem(text: string) {
    try {
      lastClipboardText.current = text;
      await writeText(text);

      setMessage("Copied");
      window.setTimeout(() => setMessage(""), 1200);
    } catch (error) {
      console.error("Could not write to clipboard:", error);
      setMessage("Copy failed");
    }
  }

  function togglePin(id: string) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? { ...item, pinned: !item.pinned }
          : item,
      ),
    );
  }

  function deleteItem(id: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    );
  }

  function clearHistory() {
    setItems((currentItems) =>
      currentItems.filter((item) => item.pinned),
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-9">
        <header className="mb-7 flex flex-col items-start justify-between gap-5 sm:flex-row">
          <div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Clipboard Manager
            </h1>

            <p className="mt-2 text-sm text-neutral-400 sm:text-base">
              Your latest copied text, stored locally.
            </p>
          </div>

          <button
            type="button"
            onClick={clearHistory}
            disabled={items.length === 0}
            className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-sm font-medium transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear unpinned
          </button>
        </header>

        <div className="mb-5 flex items-center gap-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search clipboard history"
            aria-label="Search clipboard history"
            className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-neutral-100 outline-none transition placeholder:text-neutral-600 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-700"
          />

          {message && (
            <span
              role="status"
              className="shrink-0 text-sm text-neutral-400"
            >
              {message}
            </span>
          )}
        </div>

        <section className="grid gap-2.5">
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-800 px-6 py-16 text-center">
              <h2 className="text-lg font-semibold">
                No clipboard items
              </h2>

              <p className="mt-2 text-sm text-neutral-500">
                Copy some text and it will appear here.
              </p>
            </div>
          ) : (
            visibleItems.map((item) => (
              <article
                key={item.id}
                className={`flex overflow-hidden rounded-2xl border transition ${item.pinned
                  ? "border-amber-900/70 bg-amber-950/20"
                  : "border-neutral-800 bg-neutral-900/90"
                  }`}
              >
                <button
                  type="button"
                  onClick={() => void copyItem(item.text)}
                  title="Copy this item"
                  className="min-w-0 flex-1 px-4 py-4 text-left transition hover:bg-white/3"
                >
                  <p className="max-h-18 overflow-hidden wrap-break-word text-sm leading-6 text-neutral-200">
                    {item.text}
                  </p>

                  <time className="mt-2 block text-xs text-neutral-600">
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                </button>

                <div className="flex items-center gap-1 p-2.5">
                  <button
                    type="button"
                    onClick={() => togglePin(item.id)}
                    aria-label={
                      item.pinned ? "Unpin item" : "Pin item"
                    }
                    title={item.pinned ? "Unpin" : "Pin"}
                    className="flex size-9 items-center justify-center rounded-lg text-xl text-neutral-400 transition hover:bg-neutral-800 hover:text-neutral-100"
                  >
                    {item.pinned ? "★" : "☆"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    aria-label="Delete item"
                    title="Delete"
                    className="flex size-9 items-center justify-center rounded-lg text-2xl text-neutral-500 transition hover:bg-red-950/60 hover:text-red-400"
                  >
                    ×
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

export default App;