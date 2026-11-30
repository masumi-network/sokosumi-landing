import type { ReactNode } from "react";

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
}

// Once a scroll-triggered reveal: content sat at opacity 0 until an
// IntersectionObserver fired, which left pages blank whenever it did not
// (tall sections, reader modes, screenshots). The landing design reveals
// nothing on scroll outside the landing pages, so this is now a plain
// wrapper that keeps the call sites.
export default function FadeIn({ children, className = "" }: FadeInProps) {
  return <div className={className}>{children}</div>;
}
