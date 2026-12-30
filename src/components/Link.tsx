"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { inLang } from "@/lib/lang";
import { useT } from "./Words";

/** Next's link, but it stays in the reader's language. Use this one everywhere. */
export default function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={inLang(useT().at, href)} {...rest} />;
}
