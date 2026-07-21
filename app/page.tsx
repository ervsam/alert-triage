"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import rawAlerts from "@/data/alerts.json";
import { Alert, Status } from "@/lib/types";
import { FilterBar, Filters } from "@/components/FilterBar";
import { AlertTable, sortAlerts, SortKey } from "@/components/AlertTable";
import { AlertDrawer } from "@/components/AlertDrawer";
import { BulkBar } from "@/components/BulkBar";
import { SeverityBreakdown } from "@/components/SeverityBreakdown";

export default function Home() {
  const [alerts, setAlerts] = useState<Alert[]>(rawAlerts as Alert[]);
  const [filters, setFilters] = useState<Filters>({
    search: "",
    severity: "",
    status: "",
    source: "",
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [drawerWidth, setDrawerWidth] = useState(380);
  const isResizingRef = useRef(false);

  const DRAWER_MIN_WIDTH = 280;
  const DRAWER_MAX_WIDTH = 640;

  // Drag-to-resize for the detail drawer. Tracked with a ref (not state) for
  // the "is dragging" flag so the mousemove listener doesn't need to be
  // re-added on every render -- only drawerWidth itself is state, since that's
  // the only part that needs to trigger a re-render.
  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (!isResizingRef.current) return;
      const newWidth = window.innerWidth - e.clientX;
      const clamped = Math.min(DRAWER_MAX_WIDTH, Math.max(DRAWER_MIN_WIDTH, newWidth));
      setDrawerWidth(clamped);
    }
    function onMouseUp() {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  function handleDrawerResizeStart(e: React.MouseEvent) {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  const sources = useMemo(
    () => Array.from(new Set(alerts.map((a) => a.source))).sort(),
    [alerts]
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (filters.severity && a.severity !== filters.severity) return false;
      if (filters.status && a.status !== filters.status) return false;
      if (filters.source && a.source !== filters.source) return false;
      if (q) {
        const hay = `${a.id} ${a.title} ${a.assignee}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, filters]);

  const visible = useMemo(
    () => sortAlerts(filtered, sortKey, sortDir),
    [filtered, sortKey, sortDir]
  );

  const selectedAlert = alerts.find((a) => a.id === selectedId) ?? null;

  // "Related" is intentionally a narrow heuristic: same host, most recent 4,
  // excluding the alert itself. Good enough to catch an obvious wave of
  // alerts hitting one machine; see README for why this is shallow and what
  // a real correlation engine would add (time window, rule/IOC overlap).
  const relatedAlerts = useMemo(() => {
    if (!selectedAlert) return [];
    return alerts
      .filter((a) => a.host === selectedAlert.host && a.id !== selectedAlert.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4);
  }, [alerts, selectedAlert]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function handleStatusChange(id: string, status: Status) {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function handleToggleCheck(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleToggleCheckAll(checked: boolean) {
    setCheckedIds(() => {
      if (!checked) return new Set();
      return new Set(visible.map((a) => a.id));
    });
  }

  function handleBulkApply(status: Status) {
    setAlerts((prev) =>
      prev.map((a) => (checkedIds.has(a.id) ? { ...a, status } : a))
    );
    setCheckedIds(new Set());
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Alert Triage Mini-View</h1>
          <div className="subtitle">D3 Security — take-home exercise</div>
        </div>
      </header>

      <div className="main">
        <div className="list-pane">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            sources={sources}
            visibleCount={visible.length}
            totalCount={alerts.length}
          />

          <div className="queue-health-bar">
            <SeverityBreakdown alerts={visible} />
          </div>

          <BulkBar
            count={checkedIds.size}
            onApply={handleBulkApply}
            onClear={() => setCheckedIds(new Set())}
          />

          <div className="table-wrap">
            <AlertTable
              alerts={visible}
              selectedId={selectedId}
              onSelect={setSelectedId}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              checkedIds={checkedIds}
              onToggleCheck={handleToggleCheck}
              onToggleCheckAll={handleToggleCheckAll}
            />
          </div>
        </div>

        <AlertDrawer
          alert={selectedAlert}
          related={relatedAlerts}
          onStatusChange={handleStatusChange}
          onSelectRelated={setSelectedId}
          width={drawerWidth}
          onResizeStart={handleDrawerResizeStart}
        />
      </div>
    </div>
  );
}
