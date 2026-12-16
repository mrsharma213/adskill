import type { ReactNode } from "react";

export const MOBY_URL = "https://www.triplewhale.com/moby-ai/creative-mode?utm_source=niksharma";

export function MobyLink({ children }: { children: ReactNode }) {
  return (
    <a className="tw-link" href={MOBY_URL} target="_blank" rel="noopener">
      {children}
    </a>
  );
}
