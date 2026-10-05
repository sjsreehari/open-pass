import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: { owner: string; repo: string } }
) {
  const session = await auth();
  const repoFullName = `${params.owner}/${params.repo}`;

  const body = (await req.json()) as {
    isActive?: boolean;
    settings?: Record<string, unknown>;
  };

  // Find or create repo
  let repo = await db.repo.findFirst({
    where: { fullName: { equals: repoFullName, mode: "insensitive" } },
  });

  if (!repo) {
    repo = await db.repo.create({
      data: {
        fullName: repoFullName,
        githubId: Math.floor(Math.random() * 1000000) + 1000,
        ownerLogin: params.owner,
      },
    });
  }

  // Find or pick user
  let userId = session?.user?.id;
  if (!userId) {
    const demoUser = await db.user.findFirst();
    userId = demoUser?.id;
  }

  if (!userId) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const optIn = await db.repoOptIn.upsert({
    where: { repoId: repo.id },
    create: {
      repoId: repo.id,
      ownerUserId: userId,
      isActive: body.isActive ?? true,
      settings: (body.settings ?? {}) as object,
    },
    update: {
      isActive: body.isActive ?? true,
      settings: (body.settings ?? {}) as object,
    },
  });

  return NextResponse.json({ success: true, optIn });
}
