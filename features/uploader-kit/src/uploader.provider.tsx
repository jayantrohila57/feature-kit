"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";
import { createUploaderStore, type UploaderStore } from "./uploader.store";

const UploaderContext = createContext<UploaderStore | null>(null);

export function UploaderProvider({
  children,
  store,
}: {
  children: ReactNode;
  store?: UploaderStore;
}) {
  const [owned] = useState(createUploaderStore);
  return <UploaderContext.Provider value={store ?? owned}>{children}</UploaderContext.Provider>;
}

export function useUploaderKit() {
  const store = useContext(UploaderContext);
  if (!store) throw new Error("Uploader Kit requires UploaderProvider");
  return useStore(store);
}
