import type { ReactNode } from "react";
import { useBottleneck } from "../useBottleneck";

type Accent = "amber" | "sky" | "green" | "emerald" | "magenta";

/* FICSIT palette — kept under the legacy accent keys so per-node callers
   don't need to change. "magenta" is the bottleneck/orange highlight. */
const ACCENT: Record<Accent, { bar: string; text: string; glow: string }> = {
  amber:    { bar: "#fbbf24", text: "#fde68a", glow: "rgba(251, 191, 36, 0.35)" },
  sky:      { bar: "#4fc3f7", text: "#8fdcff", glow: "rgba(79, 195, 247, 0.35)" },
  green:    { bar: "#6fcf6f", text: "#a7e5a7", glow: "rgba(111, 207, 111, 0.35)" },
  emerald:  { bar: "#34d399", text: "#a7f3d0", glow: "rgba(52, 211, 153, 0.35)" },
  magenta:  { bar: "#ff7e2a", text: "#ffab66", glow: "rgba(255, 126, 42, 0.45)" },
};

export function NodeCard({
  nodeId,
  accent,
  type,
  name,
  meta,
  rate,
  badge,
  children,
}: {
  nodeId: string;
  accent: Accent;
  type: string;
  name: string;
  meta?: ReactNode;
  rate?: ReactNode;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  const report = useBottleneck();
  const isHot = report.bottleneckNodeId === nodeId;
  const isDim = report.underSuppliedNodeIds.has(nodeId);

  const tone = isHot ? ACCENT.magenta : ACCENT[accent];

  return (
    <div
      className={`text-sm relative ${isHot ? "node-hot" : ""} ${isDim ? "node-dim" : ""}`}
      style={{
        // Industrial plate: gunmetal gradient + bevel + left accent bar.
        background: "linear-gradient(180deg, #2e2e2e 0%, #1f1f1f 100%)",
        border: "1px solid #4a4a4a",
        borderTopColor: "#5d5d5d",
        borderBottomColor: "#0a0a0a",
        borderLeft: `3px solid ${tone.bar}`,
        boxShadow: [
          "inset 0 1px 0 rgba(255,255,255,0.05)",
          "inset 0 -1px 0 rgba(0,0,0,0.6)",
          `0 2px 8px rgba(0,0,0,0.55)`,
          isHot ? `0 0 18px ${tone.glow}` : "",
        ]
          .filter(Boolean)
          .join(", "),
        padding: "0.55rem 0.75rem 0.6rem 0.7rem",
        minWidth: "190px",
        color: "var(--text)",
        transition: "transform 0.15s, box-shadow 0.18s, border-color 0.15s",
      }}
    >
      <div
        className="label-mono"
        style={{
          color: tone.text,
          marginBottom: "0.2rem",
          fontSize: "0.58rem",
          letterSpacing: "0.18em",
        }}
      >
        {type}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "0.85rem",
          letterSpacing: "0.02em",
          marginBottom: "0.3rem",
          color: "#ffffff",
        }}
      >
        {name}
      </div>
      {meta && (
        <div
          className="num"
          style={{
            fontSize: "0.66rem",
            color: "var(--text-muted)",
            lineHeight: 1.4,
          }}
        >
          {meta}
        </div>
      )}
      {rate !== undefined && (
        <div
          className="num"
          style={{
            fontSize: "0.95rem",
            fontWeight: 700,
            marginTop: "0.4rem",
            color: "#ffffff",
            letterSpacing: "0.02em",
          }}
        >
          {rate}
        </div>
      )}
      {(isHot || badge) && (
        <div
          className="label-mono"
          style={{
            display: "inline-block",
            marginTop: "0.35rem",
            padding: "0.1rem 0.45rem",
            border: `1px solid ${isHot ? tone.bar : "rgba(255,255,255,0.12)"}`,
            color: isHot ? tone.text : "var(--text-faint)",
            background: isHot ? "rgba(255, 126, 42, 0.12)" : "rgba(0, 0, 0, 0.4)",
            fontSize: "0.58rem",
            letterSpacing: "0.14em",
          }}
        >
          {isHot ? "Bottleneck" : badge}
        </div>
      )}
      {children}
    </div>
  );
}
