import { createStore } from "zustand/vanilla";

export type UploaderVisibility = "closed" | "open" | "minimized";
export type UploaderWorkStatus = {
  phase: "idle" | "active" | "completed" | "attention" | "failed" | "canceled";
  label: string;
  /** Optional host-owned count of selected but not yet transferred files. */
  draftCount?: number;
  draftStatus?: string;
  summaryLabel?: string;
  cardStepLabel?: string;
  progress?: number;
  currentStep?: number;
  totalSteps?: number;
  stepLabel?: string;
};
export type UploaderStoreState = {
  visibility: UploaderVisibility;
  open: () => void;
  minimize: () => void;
  /** One-shot recovery of durable unfinished work after a full page load. */
  recoverMinimized: () => void;
  dismiss: (active: boolean) => void;
};
export function createUploaderStore() {
  return createStore<UploaderStoreState>((set) => ({
    visibility: "closed",
    open: () => set({ visibility: "open" }),
    minimize: () =>
      set((state) => (state.visibility === "open" ? { visibility: "minimized" } : state)),
    recoverMinimized: () =>
      set((state) => (state.visibility === "closed" ? { visibility: "minimized" } : state)),
    dismiss: (active) =>
      set((state) => {
        if (state.visibility === "closed") return state;
        return { visibility: active ? "minimized" : "closed" };
      }),
  }));
}
export type UploaderStore = ReturnType<typeof createUploaderStore>;
