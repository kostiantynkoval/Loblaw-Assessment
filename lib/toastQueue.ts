import { UNSTABLE_ToastQueue } from "react-aria-components";

export type AppToast = {
  title: string;
  description?: string;
  tone: "success" | "failure";
};

export const toastQueue = new UNSTABLE_ToastQueue<AppToast>({
  maxVisibleToasts: 5,
});

export const TOAST_TIMEOUT_MS = 6000;

const settledToasts = new Set<string>();

export function toastQuerySettle(key: string, toast: AppToast) {
  if (settledToasts.has(key)) {
    return;
  }

  settledToasts.add(key);
  toastQueue.add(toast, { timeout: TOAST_TIMEOUT_MS });
}

export function resetToastDedupe() {
  settledToasts.clear();
}
