import { useGraphStore } from "@/graph/store";
import { useComputed } from "@/graph/useComputed";
import { useBottleneck } from "@/graph/useBottleneck";
import { gameData } from "@/data";
import { summarise } from "@/engine/summarise";

export default function SummaryBar() {
  const graph = useGraphStore((s) => s.graph);
  const res = useComputed();
  const sum = summarise(gameData, graph, res);
  const report = useBottleneck();

  const rawCells = Object.entries(sum.rawInputsPerMin).map(([k, v]) => ({
    k: gameData.items[k]?.displayName ?? k,
    v: `${v.toFixed(0)}/min`,
  }));

  let hotText: string | null = null;
  if (report.bottleneckNodeId) {
    const node = graph.nodes[report.bottleneckNodeId];
    const label =
      node?.kind === "miner"
        ? `Miner ${node.mk.toUpperCase()}`
        : node?.kind === "machine"
          ? (gameData.recipes[node.recipeId]?.displayName ?? "Machine")
          : (node?.kind ?? "node");
    const delta = report.bottleneckDelta;
    hotText = delta
      ? `${label} · −${delta.perMinShortfall.toFixed(0)} ${gameData.items[delta.itemId]?.displayName ?? delta.itemId}/min`
      : label;
  }

  return (
    <footer className="ficsit-footerbar h-9 flex items-center px-2 shrink-0">
      <SummaryCell k="Raw Inputs">
        {rawCells.length === 0 ? (
          <span style={{ color: "var(--text-faint)" }}>—</span>
        ) : (
          rawCells.map((c, i) => (
            <span key={i} className="ml-1">
              {c.k} <span className="num">{c.v}</span>
              {i < rawCells.length - 1 ? " ·" : ""}
            </span>
          ))
        )}
      </SummaryCell>
      <SummaryCell k="Power">
        <span className="num">{sum.totalPowerMW.toFixed(1)}</span>
        <span style={{ color: "var(--text-muted)", marginLeft: "0.25rem", fontSize: "0.7rem" }}>
          MW
        </span>
      </SummaryCell>
      <SummaryCell k="Points">
        <span className="num">{sum.totalPointsPerMin.toFixed(0)}</span>
        <span style={{ color: "var(--text-muted)", marginLeft: "0.25rem", fontSize: "0.7rem" }}>
          /min
        </span>
      </SummaryCell>
      <span className="flex-1" />
      {hotText && (
        <span className="ficsit-pill ficsit-pill-hot" style={{ marginRight: "0.4rem" }}>
          <span>Hot</span>
          <span style={{ color: "var(--accent-orange-2)" }}>{hotText}</span>
        </span>
      )}
    </footer>
  );
}

function SummaryCell({
  k,
  children,
  hot,
}: {
  k: string;
  children: React.ReactNode;
  hot?: boolean;
}) {
  return (
    <span className="ficsit-stat">
      <span
        className="label-mono"
        style={{ color: hot ? "var(--accent-orange-2)" : "var(--text-muted)" }}
      >
        {k}
      </span>
      <span className="ficsit-stat-value">{children}</span>
    </span>
  );
}
