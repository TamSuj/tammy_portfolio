"use client";

import { Component, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface WebGLFallbackProps {
  className?: string;
  message?: string;
}

export function WebGLFallback({
  className,
  message = "This component needs WebGL, which is unavailable in this browser.",
}: WebGLFallbackProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-[#f4f4f4] p-6 text-center text-sm text-neutral-500",
        className,
      )}
    >
      <p>{message}</p>
    </div>
  );
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
