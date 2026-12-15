import type { ReactNode } from "react";
/** Text that stays in English in every language, such as the agent's own session. A component's returned
 *  strings never pass through the translating JSX runtime, so this only hands its children back. */
export function En({ children }: { children?: ReactNode }) {
  return children ?? null;
}
