import { NextResponse, type NextRequest } from "next/server";

import { publicClipFiles } from "./features/journey/character/performances";

export function proxy(request:NextRequest) {
  const hosted=process.env.VERCEL==="1" || Boolean(process.env.VERCEL_ENV);
  if (!hosted) return NextResponse.next();
  const path=request.nextUrl.pathname;
  if (path.startsWith("/illustrated/motion/") && publicClipFiles.has(path.split("/").at(-1) ?? "")) {
    return NextResponse.next();
  }
  return new NextResponse(null,{status:404,headers:{"X-Robots-Tag":"noindex, nofollow"}});
}

export const config={
  matcher:[
    "/journey/:path*",
    "/illustrated/motion/:path*",
    "/illustrated/presentation-arm.webp",
    "/illustrated/presentation.webp",
    "/illustrated/walk-rig.webp",
  ],
};
