"use client";

import { useState } from "react";
import {
  Banknote,
  Check,
  CreditCard,
  Landmark,
  Plus,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/BarpulseShell";
import {
  BillItems,
  PageHeading,
  SearchField,
  StatusBadge,
  Tabs,
} from "@/components/BarpulseCommon";
import { clock, notify, useBar } from "@/components/BarpulseProvider";
import { money, total, type Receipt } from "@/lib/barpulse";

function ReceiptCard({ receipt }: { receipt: Receipt }) {
  return (
    <div className="surface p-6 max-w-xl">
      <div className="text-center border-b border-dashed border-border pb-5">
        <Check className="mx-auto text-success mb-3" size={34} />
        <h2 className="text-xl font-bold">Payment complete</h2>
        <p className="text-muted-foreground text-xs mt-2">
          {receipt.tagId} is ready for exit check
        </p>
      </div>
      <div className="py-5 space-y-3">
        {receipt.items.map((i) => (
          <div key={i.id} className="flex justify-between text-xs">
            <span>
              {i.quantity} × {i.name}
            </span>
            <span>{money(i.price * i.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-dashed border-border pt-4 flex justify-between font-bold">
        <span>Paid by {receipt.method}</span>
        <span>{money(receipt.total)}</span>
      </div>
      <p className="text-muted-foreground text-[10px] mt-3">
        {receipt.id} · {receipt.time}
      </p>
    </div>
  );
}

export function CashierWorkspace() {
  const { state, dispatch } = useBar();
  const [view, setView] = useState("Bills queue");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("TAG-003");
  const [method, setMethod] = useState("Cash");
  const [extraId, setExtraId] = useState(
    state.menu.find((i) => i.available)?.id ?? ""
  );
  const [lastReceipt, setLastReceipt] = useState<Receipt | null>(null);

  const queue = state.tags.filter(
    (t) =>
      ["ACTIVE", "PENDING_PAYMENT"].includes(t.status) &&
      t.id.toLowerCase().includes(search.toLowerCase())
  );

  const tag =
    state.tags.find(
      (t) => t.id === selected && ["ACTIVE", "PENDING_PAYMENT"].includes(t.status)
    ) ?? queue[0];

  function addExtra() {
    const item = state.menu.find((i) => i.id === extraId && i.available);
    if (!tag || !item) return;

    dispatch({
      type: "order",
      tagId: tag.id,
      items: [
        {
          id: crypto.randomUUID(),
          menuId: item.id,
          name: item.name,
          price: item.price,
          section: item.section,
          quantity: 1,
          time: clock(),
          server: "Cashier",
        },
      ],
    });
    notify(`${item.name} added to ${tag.id}`);
  }

  function pay() {
    if (!tag || total(tag.items) <= 0) return;

    const receipt: Receipt = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      tagId: tag.id,
      items: tag.items.map((i) => ({ ...i })),
      total: total(tag.items),
      method,
      time: clock(),
    };

    dispatch({
      type: "pay",
      tagId: tag.id,
      method,
      id: receipt.id,
      time: receipt.time,
    });
    setLastReceipt(receipt);
    notify(`${tag.id} marked as paid`);
  }

  return (
    <Shell>
      <PageHeading
        title="Settle up beautifully."
        description="Every bill, every balance, handled with precision."
      >
        <span className="status status-PENDING_PAYMENT">
          {queue.length} OPEN BILLS
        </span>
      </PageHeading>

      <Tabs
        tabs={["Bills queue", "Settled receipts"]}
        value={view}
        onChange={setView}
      />

      {view === "Settled receipts" ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {state.receipts.map((r) => (
            <ReceiptCard key={r.id} receipt={r} />
          ))}
        </div>
      ) : lastReceipt ? (
        <div>
          <ReceiptCard receipt={lastReceipt} />
          <Button className="mt-5" onClick={() => setLastReceipt(null)}>
            Back to bills queue
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[360px_1fr] gap-6">
          <aside className="surface p-4 self-start">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="Search tag ID…"
            />
            <div className="space-y-2 mt-4">
              {queue.map((t) => (
                <Button
                  key={t.id}
                  variant="ghost"
                  className={`w-full h-auto justify-between p-3 border ${
                    tag?.id === t.id
                      ? "border-primary bg-primary/5"
                      : "border-transparent"
                  }`}
                  onClick={() => setSelected(t.id)}
                >
                  <div className="text-left">
                    <div className="font-mono font-semibold">{t.id}</div>
                    <div className="text-muted-foreground text-[10px] mt-1">
                      {t.table}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{money(total(t.items))}</div>
                    <div className="mt-1">
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                </Button>
              ))}
              {!queue.length && (
                <div className="empty-state">No open bills.</div>
              )}
            </div>
          </aside>

          {tag && (
            <section className="surface p-5">
              <div className="flex justify-between gap-3 mb-5">
                <div>
                  <div className="flex gap-3 items-center">
                    <h2 className="text-xl font-bold font-mono">{tag.id}</h2>
                    <StatusBadge status={tag.status} />
                  </div>
                  <p className="text-muted-foreground text-xs mt-2">
                    {tag.table} · Served by {tag.server}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground text-[10px]">
                    Balance due
                  </p>
                  <p className="text-2xl font-bold text-warning">
                    {money(total(tag.items))}
                  </p>
                </div>
              </div>

              <BillItems
                items={tag.items}
                onVoid={(id) => {
                  dispatch({ type: "void", tagId: tag.id, lineId: id });
                  notify("Item voided and total updated");
                }}
              />

              <div className="grid md:grid-cols-[1fr_auto] gap-3 my-6 p-4 bg-secondary/50 rounded-md">
                <select
                  className="field"
                  aria-label="Extra menu item"
                  value={extraId}
                  onChange={(e) => setExtraId(e.target.value)}
                >
                  {state.menu
                    .filter((i) => i.available)
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} · {money(i.price)}
                      </option>
                    ))}
                </select>
                <Button
                  variant="outline"
                  disabled={
                    !state.menu.some((i) => i.id === extraId && i.available)
                  }
                  onClick={addExtra}
                >
                  <Plus /> Add extra item
                </Button>
              </div>

              <h3 className="panel-heading mb-3">Payment method</h3>
              <div className="grid sm:grid-cols-3 gap-3 mb-6">
                {[
                  { n: "Cash", i: Banknote },
                  { n: "POS Card Reader", i: CreditCard },
                  { n: "Bank Transfer", i: Landmark },
                ].map((m) => (
                  <Button
                    key={m.n}
                    variant="outline"
                    className={`h-16 ${
                      method === m.n
                        ? "border-primary text-primary bg-primary/5"
                        : ""
                    }`}
                    onClick={() => setMethod(m.n)}
                  >
                    <m.i />
                    {m.n}
                  </Button>
                ))}
              </div>

              <Button
                className="w-full h-12"
                disabled={total(tag.items) <= 0}
                onClick={pay}
              >
                <Wallet />
                Mark bill as paid · {money(total(tag.items))}
              </Button>

              {total(tag.items) <= 0 && (
                <p className="text-xs text-warning mt-3">
                  Add an item before taking payment.
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}