import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social preview card shown when the link is posted on LinkedIn, Slack etc.
export default function OpengraphImage() {
  const bars = [
    { label: "Remote contract", value: "€18,576 / yr", width: 100, color: "#e6b84a" },
    { label: "Local agency", value: "€13,380 / yr", width: 72, color: "#8aa4f7" },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d0f13",
          color: "#eceef3",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 600 }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, border: "4px solid #eceef3", display: "flex" }} />
          {site.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2 }}>
            Which job offer actually pays more?
          </div>
          <div style={{ fontSize: 30, color: "#9ba1ae" }}>
            Kosovo take-home pay after pension and tax, side by side.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {bars.map((b) => (
            <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}>
                <span>{b.label}</span>
                <span>{b.value}</span>
              </div>
              <div style={{ display: "flex", height: 16, borderRadius: 8, background: "#1b1f27" }}>
                <div style={{ width: `${b.width}%`, borderRadius: 8, background: b.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
