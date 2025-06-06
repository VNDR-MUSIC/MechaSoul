import type { SVGProps } from 'react';

export function MechaSoulLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="currentColor"
      {...props}
    >
      <path d="M50 10 L10 30 L10 70 L50 90 L90 70 L90 30 Z M50 15 L85 32.5 L85 67.5 L50 85 L15 67.5 L15 32.5 Z" />
      <path d="M50 40 L30 50 L50 60 L70 50 Z" />
      <path d="M50 20 L25 35 L25 65 L50 80 L75 65 L75 35 Z" opacity="0.5" />
      <circle cx="50" cy="50" r="5" fill="hsl(var(--accent))" />
    </svg>
  );
}
