import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "Akash Chaurasia — M.Tech CSE @ NIT Delhi | July 2027 PhD Applicant";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf8f5",
          color: "#16181d",
          padding: "64px",
          border: "12px solid #e5dfd5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              backgroundColor: "#1e4d6b",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            AC
          </div>
          <span
            style={{
              fontSize: "20px",
              color: "#1e4d6b",
              fontWeight: 600,
              letterSpacing: "0.06em",
            }}
          >
            JULY 2027 FULL-TIME PHD APPLICANT
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.08 }}>
            Akash Chaurasia
          </div>
          <div style={{ fontSize: "28px", color: "#565d6a", lineHeight: 1.35 }}>
            M.Tech CSE @ NIT Delhi | AI, Intelligent Transportation Systems,
            Federated Learning &amp; LLMs
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e5dfd5",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#565d6a",
          }}
        >
          <span style={{ fontStyle: "italic" }}>
            &ldquo;Nolo in omnia paratus; malo cum omnibus discere.&rdquo;
          </span>
          <span style={{ color: "#1e4d6b", fontWeight: 600 }}>
            github.com/ChaurasiyaAkash
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
