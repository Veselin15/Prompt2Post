import { NextRequest, NextResponse } from "next/server";

/**
 * Invite links: /r/{code} remembers who sent the visitor for 30 days, then
 * sends them to sign up. The code is attached to their account on their first
 * generation (see /api/generate), where both sides earn bonus posts.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const res = NextResponse.redirect(new URL("/sign-up?ref=invite", req.url));
  if (/^[a-z0-9]{6,12}$/i.test(code)) {
    res.cookies.set("p2p_ref", code.toLowerCase(), {
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
    });
  }
  return res;
}
