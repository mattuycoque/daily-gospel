import { NextResponse } from "next/server";

// Not cached — every request must re-check the password server-side.
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const expectedPassword = process.env.FAMILY_PRAYER_PASSWORD;
  const rawContent = process.env.FAMILY_PRAYER_CONTENT;

  if (!expectedPassword || !rawContent) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  let password: unknown;
  try {
    const body = await request.json();
    password = body?.password;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof password !== "string" || password !== expectedPassword) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const content = rawContent.replace(/\\n/g, "\n");
  return NextResponse.json({ content });
}
