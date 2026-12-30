import { Intro } from "@/components/Intro";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <><Intro to="passport" />{children}</>;
}
