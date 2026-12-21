import { renderVisa } from "@/lib/documents";
import { image } from "@/lib/respond";

// /visa/{login}/{owner}/{repo}.svg
export async function GET(_req: Request, { params }: { params: Promise<{ login: string; owner: string; file: string }> }) {
  const { login, owner, file } = await params;
  return image(async () => (file.endsWith(".svg") ? renderVisa(login, owner, file.slice(0, -4)) : null));
}
