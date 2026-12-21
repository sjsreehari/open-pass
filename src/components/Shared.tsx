import { ViewTransition, type ReactNode } from "react";

/** The same stamp or visa on two pages. Following a link between them moves it across. */
export function Shared({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={id.toLowerCase().replace(/[^a-z0-9]/g, "_")} share="glide" default="none">
      {children}
    </ViewTransition>
  );
}
