import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const QUIET_MS = 500;

/**
 * Saves once nobody has typed for half a second. Whatever still waits when the form
 * leaves the screen is saved then.
 */
export const useAutoSave = <Value>(save: (value: Value) => Promise<unknown>) => {
  const [saving, setSaving] = useState(false);
  const latestSave = useRef(save);
  const waiting = useRef<{ value: Value; timer: ReturnType<typeof setTimeout> }>();
  latestSave.current = save;

  const flush = useCallback(async () => {
    if (!waiting.current) return;
    const { value, timer } = waiting.current;
    clearTimeout(timer);
    waiting.current = undefined;

    try {
      await latestSave.current(value);
    } catch {
      toast.error("That wasn't saved. Please try again.");
    }
    if (!waiting.current) setSaving(false);
  }, []);

  useEffect(
    () => () => {
      flush();
    },
    [flush]
  );

  const saveSoon = (value: Value) => {
    clearTimeout(waiting.current?.timer);
    waiting.current = { value, timer: setTimeout(flush, QUIET_MS) };
    setSaving(true);
  };

  return { saving, saveSoon };
};
