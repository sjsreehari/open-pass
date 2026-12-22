import { llmsTxt, plain } from "@/lib/llms";

export const dynamic = "force-static";
export const GET = () => plain(llmsTxt());
