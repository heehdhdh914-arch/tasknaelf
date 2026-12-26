'use client';

import type { MouseEvent, ReactNode } from 'react';

type ScrollLinkProps = {
  targetId: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  onNavigate?: () => void;
};

export function ScrollLink({ targetId, children, className, ariaLabel, onNavigate }: ScrollLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    onNavigate?.();
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return <a href="/" className={className} aria-label={ariaLabel} onClick={handleClick}>{children}</a>;
}
