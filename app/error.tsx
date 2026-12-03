"use client";

import { catchError, type ErrorInfo } from "next/error";
import ErrorRecovery from "@/components/shared/Page/ErrorRecovery";

function ErrorFallback({ title }: { title?: string }, { error, retry }: ErrorInfo) {
  return <ErrorRecovery error={error} retry={retry} title={title} />;
}

export default catchError(ErrorFallback);
