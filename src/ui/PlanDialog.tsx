import { useMemo, useState } from "react";
import { gameData } from "@/data";
import { useGraphStore } from "@/graph/store";
import { planChainFor } from "@/engine/planner";

type Props = { open: boolean; onClose: () => void };

export default function PlanDialog({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(gameData.items)
      .filter((i) => i.displayName.toLowerCase().includes(q))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [query]);

  if (!open) return null;

  const onPick = (itemId: string) => {
    const store = useGraphStore.getState();
    const plan = planChainFor(gameData, store.graph, itemId);
    setWarnings(plan.warnings);
    for (const n of plan.newNodes) store.addNodeRaw(n);
    for (const e of plan.newEdges) store.addEdgeRaw(e);
    if (plan.warnings.length === 0) onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(0, 0, 0, 0.7)" }}
      onClick={onClose}
    >
      <div
        className="ficsit-plate flex flex-col"
        style={{ width: 460, maxHeight: "82vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ficsit-sidebar-header flex items-center justify-between">
          <div className="ficsit-wordmark text-sm flex items-baseline gap-[0.14em]">
            <span>AUTO</span>
            <span className="accent">·</span>
            <span>BUILD CHAIN</span>
          </div>
          <button className="ficsit-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 overflow-hidden">
          <p
            className="label-mono"
            style={{ color: "var(--text-muted)", fontSize: "0.6rem", lineHeight: 1.6 }}
          >
            Pick the item you want. The planner adds machines for the default recipe
            chain, wiring up to source nodes already on the canvas.
          </p>

          <input
            autoFocus
            type="text"
            placeholder="Search items…"
            className="ficsit-input w-full"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div
            className="overflow-auto"
            style={{
              background: "#111111",
              border: "1px solid var(--border)",
              borderTopColor: "var(--border-lo)",
              borderBottomColor: "var(--border-hi)",
              boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.6)",
              maxHeight: "20rem",
            }}
          >
            {candidates.map((it) => (
              <button
                key={it.id}
                className="w-full text-left flex items-center justify-between"
                onClick={() => onPick(it.id)}
                style={{
                  padding: "0.4rem 0.65rem",
                  fontFamily: "var(--font-display)",
                  fontSize: "0.85rem",
                  color: "var(--text)",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
                  background: "transparent",
                  transition: "background 0.1s, color 0.1s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 126, 42, 0.1)";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text)";
                }}
              >
                <span>{it.displayName}</span>
                <span
                  className="label-mono"
                  style={{ fontSize: "0.55rem", color: "var(--text-faint)" }}
                >
                  {it.form}
                </span>
              </button>
            ))}
            {candidates.length === 0 && (
              <div
                className="label-mono"
                style={{
                  padding: "0.8rem",
                  color: "var(--text-faint)",
                  fontSize: "0.6rem",
                  textAlign: "center",
                }}
              >
                No items match.
              </div>
            )}
          </div>

          {warnings.length > 0 && (
            <div
              style={{
                background: "rgba(255, 126, 42, 0.08)",
                border: "1px solid var(--accent-orange)",
                padding: "0.6rem 0.75rem",
                color: "var(--accent-orange-2)",
                fontSize: "0.72rem",
                fontFamily: "var(--font-display)",
                lineHeight: 1.6,
              }}
            >
              <div className="label-mono" style={{ color: "var(--accent-orange-2)", marginBottom: "0.25rem" }}>
                Planner Warnings
              </div>
              {warnings.map((w, i) => (
                <div key={i}>• {w}</div>
              ))}
              <div style={{ color: "var(--text-muted)", marginTop: "0.35rem", fontSize: "0.66rem" }}>
                Chain added where possible. Add the missing source nodes and re-plan.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
