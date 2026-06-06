const SECTIONS: { label: string; items: { kind: string; label: string; color: string }[] }[] = [
  {
    label: "Sources",
    items: [
      { kind: "miner", label: "Miner", color: "#fbbf24" },
      { kind: "water-extractor", label: "Water Extractor", color: "#4fc3f7" },
      { kind: "oil-pump", label: "Oil Pump", color: "#4fc3f7" },
      { kind: "resource-well", label: "Resource Well", color: "#6fcf6f" },
    ],
  },
  {
    label: "Process",
    items: [{ kind: "machine", label: "Machine", color: "#4fc3f7" }],
  },
  {
    label: "Output",
    items: [
      { kind: "sink", label: "AWESOME Sink", color: "#ff7e2a" },
      { kind: "output", label: "Output", color: "#6fcf6f" },
    ],
  },
];

export default function Palette() {
  return (
    <aside className="ficsit-sidebar w-48 overflow-auto flex flex-col">
      <div className="ficsit-sidebar-header">
        <div className="ficsit-wordmark text-xs flex items-baseline gap-[0.14em]">
          <span>NODE</span>
          <span className="accent">·</span>
          <span>CATALOG</span>
        </div>
        <div className="label-mono" style={{ fontSize: "0.55rem", marginTop: "0.25rem" }}>
          Drag onto canvas
        </div>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.label} className="pb-2">
          <div className="ficsit-section">
            <span className="label-mono" style={{ color: "var(--text)", fontSize: "0.65rem" }}>
              {section.label}
            </span>
          </div>
          {section.items.map((it) => (
            <div
              key={it.kind}
              className="ficsit-palette-item"
              draggable
              onDragStart={(e) => e.dataTransfer.setData("application/x-satcalc-kind", it.kind)}
            >
              <span
                aria-hidden
                className="ficsit-palette-swatch"
                style={{ background: it.color }}
              />
              {it.label}
            </div>
          ))}
        </div>
      ))}
    </aside>
  );
}
