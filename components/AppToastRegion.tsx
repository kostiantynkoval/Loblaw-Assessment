"use client";

import {
  Button,
  Text,
  UNSTABLE_Toast,
  UNSTABLE_ToastContent,
  UNSTABLE_ToastRegion,
} from "react-aria-components";
import { toastQueue } from "@/lib/toastQueue";
import styles from "./AppToastRegion.module.css";

export function AppToastRegion() {
  return (
    <UNSTABLE_ToastRegion queue={toastQueue} className={styles.region}>
      {({ toast }) => (
        <UNSTABLE_Toast
          toast={toast}
          className={
            toast.content.tone === "failure" ? styles.failure : styles.success
          }
        >
          <UNSTABLE_ToastContent className={styles.content}>
            <Text slot="title" className={styles.title}>
              {toast.content.title}
            </Text>
            {toast.content.description ? (
              <Text slot="description">{toast.content.description}</Text>
            ) : null}
          </UNSTABLE_ToastContent>
          <Button slot="close" className={styles.close} aria-label="Close">
            ×
          </Button>
        </UNSTABLE_Toast>
      )}
    </UNSTABLE_ToastRegion>
  );
}
