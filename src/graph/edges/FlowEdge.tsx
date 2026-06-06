import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from "@xyflow/react";
import { gameData } from "@/data";
import { useGraphStore } from "../store";
import { useComputed } from "../useComputed";
import type { BeltTier, PipeTier } from "@/engine/graph";

/* FICSIT edge palette — orange for solids (conveyor belts),
   cyan for fluids (pipes), green for gases. */
function colourForForm(form?: string) {
  if (form === "fluid")
    return { stroke: "#4fc3f7", glow: "rgba(79, 195, 247, 0.5)", chip: "#4fc3f7" };
  if (form === "gas")
    return { stroke: "#6fcf6f", glow: "rgba(111, 207, 111, 0.5)", chip: "#6fcf6f" };
  return { stroke: "#ff7e2a", glow: "rgba(255, 126, 42, 0.5)", chip: "#ff7e2a" };
}

function capacityFor(form: string | undefined, tier: BeltTier | PipeTier | undefined): number {
  if (form === "fluid" || form === "gas") {
    const t = (tier ?? "mk2") as PipeTier;
    return gameData.pipeTierPerMin[t];
  }
  const t = (tier ?? "mk5") as BeltTier;
  return gameData.beltTierPerMin[t];
}

function tierOptionsFor(form: string | undefined): string[] {
  if (form === "fluid" || form === "gas") return ["mk1", "mk2"];
  return ["mk1", "mk2", "mk3", "mk4", "mk5", "mk6"];
}

export default function FlowEdge(props: EdgeProps) {
  const edge = useGraphStore((s) => s.graph.edges.find((e) => e.id === props.id));
  const updateEdgeTier = useGraphStore((s) => s.updateEdgeTier);
  const updateEdgeSplitRatio = useGraphStore((s) => s.updateEdgeSplitRatio);
  const hasSiblings = useGraphStore((s) => {
    if (!edge) return false;
    return s.graph.edges.some(
      (e) => e.id !== props.id && e.fromNodeId === edge.fromNodeId && e.itemId === edge.itemId,
    );
  });
  const computed = useComputed().edges[props.id];
  const [path, labelX, labelY] = getBezierPath(props);
  const item = edge ? gameData.items[edge.itemId] : undefined;
  const palette = colourForForm(item?.form);
  const rate = computed?.amountPerMin ?? 0;
  const cap = capacityFor(item?.form, edge?.tier);
  const over = rate > cap;
  const tier = edge?.tier ?? (item?.form === "fluid" || item?.form === "gas" ? "mk2" : "mk5");
  const stroke = over ? "#e54444" : palette.stroke;

  return (
    <>
      <BaseEdge
        path={path}
        style={{
          stroke,
          strokeWidth: over ? 3 : 2,
          filter: over
            ? "drop-shadow(0 0 6px rgba(229, 68, 68, 0.6))"
            : `drop-shadow(0 0 6px ${palette.glow})`,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            // FICSIT chip: dark plate with accent border
            background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)",
            color: over ? "#ffaaaa" : "var(--text)",
            border: `1px solid ${over ? "#e54444" : palette.chip}`,
            borderTop: `1px solid rgba(255,255,255,0.08)`,
            padding: "0.18rem 0.45rem",
            boxShadow: [
              "inset 0 1px 0 rgba(255,255,255,0.06)",
              "0 2px 6px rgba(0,0,0,0.5)",
              `0 0 6px ${over ? "rgba(229,68,68,0.3)" : palette.glow}`,
            ].join(", "),
            fontFamily: "var(--font-display)",
            fontSize: "0.66rem",
            fontWeight: 600,
            letterSpacing: "0.02em",
            pointerEvents: "all",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
          }}
        >
          <span>
            {item?.displayName ?? edge?.itemId}
            <span className="num" style={{ marginLeft: "0.3rem", color: over ? "#ffaaaa" : "#ffffff" }}>
              {rate.toFixed(0)}/min
            </span>
          </span>
          {over && <span title={`Exceeds ${tier} capacity (${cap}/min)`}>⚠</span>}
          {edge && hasSiblings && (
            <input
              type="number"
              title="Split weight (relative share of output)"
              min={0.1}
              step={0.1}
              value={edge.splitRatio ?? 1}
              onChange={(ev) => {
                const v = parseFloat(ev.target.value);
                if (v > 0) updateEdgeSplitRatio(edge.id, v);
              }}
              className="num"
              style={{
                width: "2.8rem",
                background: "#111111",
                color: "var(--text)",
                border: `1px solid ${palette.chip}`,
                padding: "0 0.25rem",
                fontSize: "0.66rem",
                textAlign: "center",
              }}
            />
          )}
          {edge && (
            <select
              className="label-mono"
              style={{
                background: "#111111",
                color: "var(--text)",
                border: `1px solid ${palette.chip}`,
                padding: "0 0.25rem",
                textTransform: "uppercase",
                appearance: "none",
              }}
              value={tier}
              onChange={(e) => updateEdgeTier(edge.id, e.target.value as BeltTier | PipeTier)}
            >
              {tierOptionsFor(item?.form).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
