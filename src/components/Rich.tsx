import { Fragment, type ReactNode } from "react";

/** A sentence with links or colours in its {gaps}, wherever each language puts them. */
export const rich = (text: string, gaps: Record<string, ReactNode>) => text.split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 ? gaps[part] : part}</Fragment>);
