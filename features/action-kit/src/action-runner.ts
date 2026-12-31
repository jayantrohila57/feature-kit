"use client";

import { useRef, useState } from "react";
import type { ActionDescriptor } from "./action.types";

export function useAction(action: ActionDescriptor) {
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [confirming, setConfirming] = useState(false);
  async function execute(callback = action.onAction) {
    if (lock.current || action.disabled) return;
    lock.current = true;
    setPending(true);
    setError(false);
    setConfirming(false);
    try {
      let promise: Promise<void>;
      try {
        promise = Promise.resolve(callback());
      } catch (cause) {
        promise = Promise.reject(cause);
      }
      try {
        action.toast?.track(promise, action.toast.messages);
      } catch {
        /* Feedback must not change the action result. */
      }
      await promise;
    } catch (cause) {
      setError(true);
      try {
        action.onError?.(cause);
      } catch {
        /* A consumer observer must not lock the action. */
      }
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return {
    pending,
    error,
    confirming,
    setConfirming,
    execute,
    request: () => {
      if (!lock.current && !action.disabled) {
        if (action.confirmation) setConfirming(true);
        else void execute();
      }
    },
  };
}
