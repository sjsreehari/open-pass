import { llmsFullTxt, plain } from "@/lib/llms";

export const dynamic = "force-static";
export const GET = () => plain(llmsFullTxt());
