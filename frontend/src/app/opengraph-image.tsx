import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// The card a link to the site shows when shared: the name, the headline and the contact.
export const runtime = "edge";
export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#ffffff",
          color: "#16181d",
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: "#d14343" }}>{SITE.name}</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
          {SITE.headline}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#5d6472" }}>{SITE.url.replace("https://", "")}</div>
      </div>
    ),
    size,
  );
}
