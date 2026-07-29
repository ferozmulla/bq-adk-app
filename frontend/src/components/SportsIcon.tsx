import React from 'react';

// Agent Avatar Sports Ball Icon (Baseball + Basketball dual icon matching mockup)
export const SportsAvatarIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Baseball */}
    <circle cx="8.5" cy="9.5" r="5.5" />
    <path d="M5 9.5h7" />
    <path d="M8.5 4v11" />
    {/* Basketball */}
    <circle cx="15" cy="15" r="5.5" />
    <path d="M11 15h8" />
    <path d="M15 9.5v11" />
    <path d="M12.5 12.5a5.5 5.5 0 0 1 5 5" />
  </svg>
);

// Header App Logo Sports Database Icon
export const SportsHeaderIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Basketball icon */}
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3v18" />
    <path d="M5.6 5.6a9 9 0 0 1 12.8 12.8" />
    <path d="M18.4 5.6a9 9 0 0 0-12.8 12.8" />
  </svg>
);
