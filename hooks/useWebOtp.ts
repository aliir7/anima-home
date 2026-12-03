"use client";

import { useCallback, useEffect, useRef } from "react";

type OtpRequestOptions = CredentialRequestOptions & { otp: { transport: ["sms"] } };

export function useWebOtp() {
  const request = useRef<AbortController | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = useCallback(() => {
    request.current?.abort();
    request.current = null;
    if (timeout.current !== null) clearTimeout(timeout.current);
    timeout.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const start = useCallback(() => {
    cancel();
    if (!window.isSecureContext || !("OTPCredential" in window) || !navigator.credentials?.get) return null;

    const controller = new AbortController();
    request.current = controller;
    timeout.current = setTimeout(cancel, 120_000);
    const options: OtpRequestOptions = { otp: { transport: ["sms"] }, signal: controller.signal };
    // Attach rejection handling immediately, including when SMS sending is still pending.
    const promise = (async () => {
      try {
        const credential = await navigator.credentials.get(options);
        if (!credential || !("code" in credential) || typeof credential.code !== "string") return null;
        return /^\d{6}$/.test(credential.code) ? credential.code : null;
      } catch {
        // Permission denied, timeout, or unsupported transport: manual entry remains available.
        return null;
      }
    })();
    return { promise, isCurrent: () => request.current === controller && !controller.signal.aborted };
  }, [cancel]);

  return { start, cancel };
}
