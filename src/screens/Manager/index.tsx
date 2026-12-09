"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  CreditCard,
  Download,
  MapPin,
  ShieldAlert,
  Tags,
  TrendingUp,
  User,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBar } from "@/components/BarpulseProvider";
import { Shell } from "@/components/BarpulseShell";
import {
  BillModal,
  PageHeading,
  SearchField,
  StatusBadge,
} from "@/components/BarpulseCommon";
import { money, total, type Status } from "@/lib/barpulse";

export function TagGrid({ full = false }: { full?: boolean }) {
  const { state } = useBar();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Status | "All">("All");
  const [selected, setSelected] = useState<string | null>(null);

  const filters = ["All", "ACTIVE", "PENDING_PAYMENT", "PAID", "IDLE"] as const;
  const filtered = state.tags.filter(
    (t) =>
      (filter === "All" || t.status === filter) &&
      `${t.id} ${t.table}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <h2 className="panel-heading">
            {full ? "All registered tags" : "Live tags"}
          </h2>
          <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
            {state.tags.length} tags
          </span>
          <span className="live-dot ml-2">Live</span>
        </div>

        {!full && (
          <Button
            variant="link"
            asChild
            className="text-xs h-auto p-0 text-muted-foreground"
          >
            <Link href="/tags">
              View all tags
              <ArrowRight size={13} />
            </Link>
          </Button>
        )}
      </div>

      <div className="flex gap-3 justify-between mb-5 flex-wrap">
        <div className="flex gap-1 flex-wrap">
          {filters.map((f) => (
            <Button
              key={f}
              variant="ghost"
              className={`filter-button ${filter === f ? "selected" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "All"
                ? "All tags"
                : f === "PENDING_PAYMENT"
                ? "Pending payment"
                : f.charAt(0) + f.slice(1).toLowerCase()}
              <span className="text-[9px] ml-1 opacity-60">
                {f === "All"
                  ? state.tags.length
                  : state.tags.filter((t) => t.status === f).length}
              </span>
            </Button>
          ))}
        </div>
        <SearchField value={search} onChange={setSearch} />
      </div>

      <div className="tag-grid">
        {filtered.map((t) => (
          <Button
            key={t.id}
            variant="ghost"
            className={`surface tag-card tag-card-${t.status} h-auto whitespace-normal items-stretch justify-start gap-0`}
            onClick={() => setSelected(t.id)}
          >
            <div className="flex justify-between items-center gap-1">
              <span className="font-mono text-[12px] font-semibold">
                {t.id}
              </span>
              <StatusBadge status={t.status} />
            </div>

            <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] mt-3">
              <MapPin size={11} />
              {t.table}
            </div>

            <div
              className={`mt-3 text-xl font-bold ${
                t.status === "IDLE" ? "text-muted-foreground" : ""
              }`}
            >
              {money(total(t.items))}
              {t.status === "PAID" && (
                <span className="text-info text-[9px] font-medium ml-2">
                  SETTLED
                </span>
              )}
            </div>

            <div className="flex justify-between items-center text-muted-foreground text-[9px] mt-auto pt-3 border-t border-border">
              <span className="flex gap-1 items-center">
                <User size={10} />
                {t.status === "IDLE" ? "Ready to assign" : t.server}
              </span>
              <span className="flex gap-1 items-center">
                <Clock3 size={10} />
                {t.status === "IDLE" ? "—" : t.opened}
              </span>
            </div>
          </Button>
        ))}
      </div>

      {!filtered.length && (
        <div className="empty-state">No tags match your search.</div>
      )}

      <BillModal tagId={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

export function Dashboard() {
  const { state } = useBar();
  const [period, setPeriod] = useState("Tonight");

  const active = state.tags.filter((t) =>
    ["ACTIVE", "PENDING_PAYMENT"].includes(t.status)
  );
  const pending = active.reduce((s, t) => s + total(t.items), 0);
  const settled = state.receipts.reduce((s, r) => s + r.total, 0);
  const alerts = state.activity.filter((a) => a.kind === "alert").length;

  const graph = ["6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM", "12 AM", "1 AM"].map(
    (hour, i) => ({
      hour,
      settled: [0, 26000, 18500, 67000, 49000, 119000, 173000, settled + 175000][
        i
      ],
      pending: [0, 13000, 11000, 29000, 38000, 58000, 72000, pending * 0.48][i],
    })
  );

  function exportReport() {
    const rows = [
      "Tag,Status,Zone,Total (NGN)",
      ...state.tags.map(
        (t) => `${t.id},${t.status},"${t.table}",${total(t.items)}`
      ),
    ];
    const url = URL.createObjectURL(
      new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "barpulse-shift-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const chartData =
    period === "Tonight"
      ? graph
      : graph.map((d) => ({
          ...d,
          settled: (d.settled ?? 0) * 1.65,
          pending: (d.pending ?? 0) * 1.4,
        }));

  return (
    <Shell>
      <PageHeading
        title="Tonight, at a glance"
        description="A live pulse on your floor, revenue, and guest experience."
      >
        <Button variant="outline" className="text-xs" onClick={exportReport}>
          <Download className="mr-1.5 h-3.5 w-3.5" />
          Export report
        </Button>
        <div className="field flex items-center gap-2 text-xs">
          <CalendarDays size={14} />
          <select
            aria-label="Report period"
            className="bg-transparent outline-none"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option>Tonight</option>
            <option>This week</option>
          </select>
        </div>
      </PageHeading>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Active tabs in house",
            value: String(active.length).padStart(2, "0"),
            suffix: `/ ${state.tags.length} tags`,
            icon: Tags,
            color: "text-primary",
            note: `${state.tags.filter((t) => t.status === "IDLE").length} tags ready to assign`,
            trend: true,
          },
          {
            label: "Unpaid pending revenue",
            value: money(pending),
            suffix: "",
            icon: Wallet,
            color: "text-warning",
            note: `${state.tags.filter((t) => t.status === "PENDING_PAYMENT").length} bills awaiting payment`,
            trend: false,
          },
          {
            label: "Today's settled revenue",
            value: money(settled),
            suffix: "",
            icon: CreditCard,
            color: "text-info",
            note: `${state.receipts.length} successful settlements`,
            trend: true,
          },
          {
            label: "Exit security alerts",
            value: String(alerts).padStart(2, "0"),
            suffix: "alerts",
            icon: ShieldAlert,
            color: "text-destructive",
            note: "Unpaid exit attempts recorded",
            trend: false,
          },
        ].map((s) => (
          <div className="surface stat-card" key={s.label}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground text-[11px] font-medium">
                {s.label}
              </span>
              <span className={`stat-icon ${s.color}`}>
                <s.icon size={17} />
              </span>
            </div>
            <div className="stat-value">
              {s.value}
              <span className="text-muted-foreground text-xs font-normal ml-2">
                {s.suffix}
              </span>
            </div>
            <div className="flex gap-1 items-center mt-2 text-[10px] text-muted-foreground">
              {s.trend ? (
                <ArrowUpRight className="text-primary" size={12} />
              ) : (
                <span
                  className={`w-1 h-1 rounded-full ${s.color.replace(
                    "text-",
                    "bg-"
                  )}`}
                />
              )}{" "}
              {s.note}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.85fr_1fr] gap-5 mb-8">
        <section className="surface p-5">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="panel-heading">Revenue pulse</h2>
              <p className="text-muted-foreground text-[10px] mt-1.5">
                {period === "Tonight"
                  ? "Hourly activity · Current shift"
                  : "Hourly averages · This week"}
              </p>
            </div>
            <span className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="live-dot">Live</span>
              <span className="border border-border rounded px-2 py-1">NGN</span>
            </span>
          </div>

          <div className="flex items-end justify-between mt-5 mb-4 gap-3">
            <div>
              <div className="text-[10px] text-muted-foreground mb-1">
                Total floor revenue
              </div>
              <span className="text-[26px] font-bold">
                {money(pending + settled)}
              </span>
              <span className="text-primary text-[10px] ml-3 inline-flex gap-1 items-center">
                <TrendingUp size={12} />
                {active.length + state.receipts.length} live bills
              </span>
            </div>
            <div className="flex gap-3 text-[9px] text-muted-foreground">
              <span className="flex gap-1 items-center">
                <span className="h-1.5 w-1.5 bg-primary rounded-full" />
                Settled
              </span>
              <span className="flex gap-1 items-center">
                <span className="h-1.5 w-1.5 bg-info rounded-full" />
                Pending
              </span>
            </div>
          </div>

          <div className="h-51.25 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 5, right: 0, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--primary)"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--primary)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 6"
                  vertical={false}
                />
                <XAxis
                  dataKey="hour"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                  tickFormatter={(v) => `${Number(v) / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    fontSize: 11,
                  }}
                  formatter={(value) => money(Number(value))}
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="settled"
                  name="Settled"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#revenue-fill)"
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="pending"
                  name="Pending"
                  stroke="var(--info)"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[9px] text-muted-foreground mt-3 flex justify-between">
            <span>Shift started at 6:00 PM</span>
            <span>Historical mock activity + live bill totals</span>
          </div>
        </section>

        <section className="surface p-5">
          <div className="flex justify-between items-center">
            <h2 className="panel-heading">Recent activity</h2>
            <span className="text-[9px] text-muted-foreground">THIS SHIFT</span>
          </div>
          <div className="mt-3">
            {state.activity.slice(0, 4).map((a, i) => (
              <div className="activity-row" key={`${a.id}-${i}`}>
                <span
                  className={`activity-symbol ${
                    a.kind === "payment"
                      ? "text-primary"
                      : a.kind === "alert"
                      ? "text-warning"
                      : "text-info"
                  }`}
                >
                  {a.kind === "payment" ? (
                    <ArrowDownLeft size={15} />
                  ) : a.kind === "alert" ? (
                    <ShieldAlert size={15} />
                  ) : (
                    <UtensilsCrossed size={15} />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium">{a.text}</p>
                  <p className="text-[9px] text-muted-foreground mt-1 truncate">
                    {a.detail}
                  </p>
                </div>
                <span className="text-[9px] text-muted-foreground">
                  {a.time}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 items-center pt-4 mt-1 text-muted-foreground text-[10px]">
            <ShieldAlert size={12} />
            Every transaction. Every tag. Accounted for.
          </div>
        </section>
      </div>

      <TagGrid />
    </Shell>
  );
}