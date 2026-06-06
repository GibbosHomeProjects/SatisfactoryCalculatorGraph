import { useMemo, useState } from "react";
import { useProjectStore } from "@/storage/projects";
import { exportCurrentProject, importProjectFromFile } from "@/storage/importExport";
import { useBottleneck } from "@/graph/useBottleneck";
import PlanDialog from "./PlanDialog";

export default function ProjectBar() {
  const projectsMap = useProjectStore((s) => s.projects);
  const projects = useMemo(() => Object.values(projectsMap), [projectsMap]);
  const current = useProjectStore((s) => s.currentProjectId);
  const ps = useProjectStore.getState();
  const [planOpen, setPlanOpen] = useState(false);
  const report = useBottleneck();
  const hotCount = (report.bottleneckNodeId ? 1 : 0) + report.underSuppliedNodeIds.size;

  return (
    <>
      <header className="ficsit-titlebar h-12 flex items-center gap-3 px-4 shrink-0">
        {/* Wordmark — FICSIT∥CALC with orange "I" dot accents like the in-game logo */}
        <div className="ficsit-wordmark flex items-baseline gap-[0.18em] text-base shrink-0 mr-2">
          <span>F</span>
          <span className="accent">I</span>
          <span>CS</span>
          <span className="accent">I</span>
          <span>T</span>
          <span className="check mx-1">∥</span>
          <span>CALC</span>
        </div>

        <span className="label-mono hidden md:inline">Project</span>

        <select
          className="ficsit-select"
          value={current ?? ""}
          onChange={(e) => ps.switchTo(e.target.value)}
        >
          <option value="" disabled>
            Select project…
          </option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <FicsitButton
          onClick={() => {
            const name = prompt("Project name?", "New Project");
            if (name) ps.createProject(name);
          }}
        >
          New
        </FicsitButton>

        <FicsitButton
          onClick={() => {
            if (!current) return;
            const name = prompt("New name?", projects.find((p) => p.id === current)?.name ?? "");
            if (name) ps.renameProject(current, name);
          }}
        >
          Rename
        </FicsitButton>

        <FicsitButton onClick={() => current && ps.duplicateProject(current)}>
          Duplicate
        </FicsitButton>

        <FicsitButton
          variant="primary"
          onClick={() => setPlanOpen(true)}
          title="Auto-build a chain from existing sources to a target item"
          kbd="⌘P"
        >
          Plan…
        </FicsitButton>

        <FicsitButton onClick={() => exportCurrentProject()}>Export</FicsitButton>

        <label className="ficsit-btn cursor-pointer">
          <span>Import</span>
          <input
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importProjectFromFile(f).catch((err) => alert(String(err)));
              e.target.value = "";
            }}
          />
        </label>

        <FicsitButton
          variant="danger"
          onClick={() => {
            if (current && confirm("Delete this project?")) ps.deleteProject(current);
          }}
        >
          Delete
        </FicsitButton>

        <span className="flex-1" />

        <FicsitButton kbd="⌘K" title="Command palette">
          ⌘K
        </FicsitButton>

        {hotCount > 0 && (
          <span className="ficsit-pill ficsit-pill-hot">
            <span className="num">{hotCount}</span>
            <span>Hot Node{hotCount === 1 ? "" : "s"}</span>
          </span>
        )}
      </header>
      <PlanDialog open={planOpen} onClose={() => setPlanOpen(false)} />
    </>
  );
}

function FicsitButton({
  children,
  onClick,
  variant,
  title,
  kbd,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "danger";
  title?: string;
  kbd?: string;
}) {
  const cls = ["ficsit-btn"];
  if (variant === "primary") cls.push("ficsit-btn-primary");
  if (variant === "danger") cls.push("ficsit-btn-danger");
  return (
    <button onClick={onClick} title={title} className={cls.join(" ")}>
      <span>{children}</span>
      {kbd && <span className="ficsit-kbd">{kbd}</span>}
    </button>
  );
}
