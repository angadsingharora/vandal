import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isMember } from "@/lib/members";

/** First gate on /app: anyone without a member's session is sent to /signin before the page
 * runs. The page checks again itself (currentMember), so this is not the only gate. */
export default auth((req) => {
  if (isMember(req.auth?.user?.email)) return NextResponse.next();
  return NextResponse.redirect(new URL("/signin", req.nextUrl.origin));
});

export const config = {
  matcher: ["/app", "/app/:path*"],
};
