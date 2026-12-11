import { create } from "zustand";
import { X } from "lucide-react";

interface ToastItem {
  id: string;
  title: string;
  type: "success" | "error" | "info";
}

interface ToastStore {
  toasts: ToastItem[];
  push: (title: string, type?: ToastItem["type"]) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (title, type = "info") => {
    const id = crypto.randomUUID();
    set((s) => ({ toasts: [...s.toasts, { id, title, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastViewport() {
  const { toasts, dismiss } = useToastStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${
            t.type === "error"
              ? "border-red-500/40 bg-red-950/90 text-red-100"
              : t.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-100"
                : "border-border bg-card text-foreground"
          }`}
        >
          <span>{t.title}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification">
            <X className="h-4 w-4 opacity-70 hover:opacity-100" />
          </button>
        </div>
      ))}
    </div>
  );
}
