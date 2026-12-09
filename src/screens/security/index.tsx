"use client";

import { useState } from "react";
import { QrCode, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/BarpulseShell";
import { BillItems, PageHeading, StatusBadge, Tabs } from "@/components/BarpulseCommon";
import { clock, notify, useBar } from "@/components/BarpulseProvider";
import { money, total } from "@/lib/barpulse";

export function SecurityWorkspace() {
  const { state, dispatch } = useBar();
  const [view, setView] = useState("Exit scanner");
  const [scanned, setScanned] = useState<string | null>(null);

  const tag = state.tags.find((t) => t.id === scanned);

  function scan(id: string) {
    const t = state.tags.find((x) => x.id === id);
    setScanned(id);
    dispatch({ type: "scan", tagId: id, time: clock() });
    notify(t?.status === "PAID" ? `${id} clear to exit` : `${id} scanned`);
  }

  return (
    <Shell>
      <PageHeading
        title="Every exit, accounted for."
        description="Scan, verify, and keep every guest moving safely."
      />

      <Tabs
        tabs={["Exit scanner", "Tag return log"]}
        value={view}
        onChange={setView}
      />

      {view === "Tag return log" ? (
        <div className="surface table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>TAG</th>
                <th>RETURNED</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {state.returns.map((r, i) => (
                <tr key={`${r.tagId}-${r.time}-${i}`}>
                  <td className="font-mono">{r.tagId}</td>
                  <td>{r.time}</td>
                  <td>
                    <StatusBadge status="IDLE" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!state.returns.length && (
            <div className="empty-state">No tags returned this shift.</div>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
          <section className="surface p-5">
            <div className="scanner mb-5">
              <span className="scan-line" />
              <div className="scanner-corners">
                <QrCode size={56} />
              </div>
              <span className="absolute bottom-5 text-xs text-muted-foreground">
                Align a guest tag in the frame
              </span>
            </div>

            <h2 className="panel-heading mb-3">Simulate tag scan</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {state.tags.map((t) => (
                <Button
                  key={t.id}
                  variant="outline"
                  className="h-auto py-2 flex-col gap-1.5"
                  onClick={() => scan(t.id)}
                >
                  <span className="font-mono text-xs">{t.id}</span>
                  <StatusBadge status={t.status} />
                </Button>
              ))}
            </div>
          </section>

          <section>
            {!tag ? (
              <div className="surface empty-state h-full grid place-items-center">
                <div>
                  <QrCode className="mx-auto mb-4" size={40} />
                  Scan a tag to verify payment.
                </div>
              </div>
            ) : tag.status === "PAID" ? (
              <div className="verification text-success animate-in zoom-in-95">
                <ShieldCheck size={55} />
                <h2 className="text-3xl font-black mt-5">
                  CLEAR TO EXIT — BILL PAID
                </h2>
                <p className="text-foreground mt-3">
                  {tag.id} · {tag.table} · {money(total(tag.items))}
                </p>
                <Button
                  className="mt-8 w-full h-12"
                  onClick={() => {
                    dispatch({ type: "reset", tagId: tag.id, time: clock() });
                    notify(`${tag.id} collected and reset`);
                  }}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Collect tag &amp; reset to IDLE
                </Button>
              </div>
            ) : ["ACTIVE", "PENDING_PAYMENT"].includes(tag.status) ? (
              <div className="verification text-destructive animate-in zoom-in-95">
                <ShieldAlert size={55} />
                <h2 className="text-3xl font-black mt-5">
                  HOLD — UNPAID BALANCE DUE
                </h2>
                <p className="text-foreground mt-3">
                  Direct guest to the cashier · {tag.table}
                </p>
                <div className="text-4xl font-black text-warning my-6">
                  {money(total(tag.items))}
                </div>
                <div className="surface text-foreground">
                  <BillItems items={tag.items} />
                </div>
              </div>
            ) : (
              <div className="verification text-muted-foreground">
                <QrCode size={55} />
                <h2 className="text-3xl font-black mt-5 text-foreground">
                  TAG IS IDLE
                </h2>
                <p className="mt-3">
                  No active guest bill. Return this tag to the host stand.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </Shell>
  );
}