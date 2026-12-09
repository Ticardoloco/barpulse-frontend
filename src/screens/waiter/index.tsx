"use client";

import { useState } from "react";
import {
  Check,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Send,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/BarpulseShell";
import {
  BillItems,
  MenuIcon,
  PageHeading,
  SearchField,
  StatusBadge,
  Tabs,
} from "@/components/BarpulseCommon";
import { clock, notify, useBar } from "@/components/BarpulseProvider";
import {
  categories,
  money,
  total,
  type LineItem,
  type MenuItem,
} from "@/lib/barpulse";

export function WaiterWorkspace() {
  const { state, dispatch } = useBar();
  const [view, setView] = useState("Menu ordering");
  const [tagId, setTagId] = useState("TAG-001");
  const [table, setTable] = useState("");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const tag = state.tags.find((t) => t.id === tagId);
  const cart = state.carts?.[tagId] ?? [];
  const blocked = tag?.status === "PAID";

  function setCart(items: LineItem[]) {
    dispatch({ type: "cart", tagId, items });
  }

  function add(item: MenuItem) {
    if (blocked || !item.available) return;
    const existing = cart.find((i) => i.menuId === item.id);
    setCart(
      existing
        ? cart.map((i) =>
            i.menuId === item.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [
            ...cart,
            {
              id: crypto.randomUUID(),
              menuId: item.id,
              name: item.name,
              price: item.price,
              section: item.section,
              quantity: 1,
              time: clock(),
              server: "Tomi A.",
            },
          ]
    );
  }

  function send() {
    if (
      !tag ||
      !cart.length ||
      blocked ||
      (tag.status === "IDLE" && !table.trim())
    )
      return;

    if (
      cart.some(
        (line) =>
          !state.menu.some((m) => m.id === line.menuId && m.available)
      )
    ) {
      notify("Remove unavailable menu items before sending");
      return;
    }

    const items = cart.map((line) => {
      const current = state.menu.find((m) => m.id === line.menuId);
      return {
        ...line,
        price: current?.price ?? line.price,
        time: clock(),
        id: crypto.randomUUID(),
      };
    });

    dispatch({
      type: "order",
      tagId,
      items,
      ...(tag.status === "IDLE" ? { table } : {}),
    });

    notify(`Order sent to ${tagId} · ${money(total(items))}`);
  }

  const catalog = state.menu.filter(
    (i) =>
      (category === "All" || i.category === category) &&
      i.name.toLowerCase().includes(search.toLowerCase())
  );

  const cartContent = (
    <section>
      <div className="surface p-5">
        <div className="flex justify-between items-center mb-5">
          <h2 className="panel-heading flex items-center gap-2">
            <ShoppingBag size={17} className="text-primary" />
            Current order
          </h2>
          <span className="text-xs text-muted-foreground">
            {cart.reduce((s, i) => s + i.quantity, 0)} items
          </span>
        </div>

        {cart.map((line) => (
          <div key={line.id} className="py-4 border-b border-border">
            <div className="flex justify-between gap-2">
              <span className="text-xs font-semibold">{line.name}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground"
                title={`Remove ${line.name}`}
                aria-label={`Remove ${line.name}`}
                onClick={() =>
                  setCart(cart.filter((i) => i.id !== line.id))
                }
              >
                <Trash2 size={13} />
              </Button>
            </div>
            <div className="text-[10px] text-muted-foreground mt-1">
              {line.section} · {money(line.price)} each
            </div>

            <div className="flex justify-between items-center mt-3">
              <div className="flex items-center border border-border rounded">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  aria-label={`Decrease ${line.name}`}
                  title="Decrease quantity"
                  onClick={() =>
                    setCart(
                      cart.flatMap((i) =>
                        i.id !== line.id
                          ? [i]
                          : i.quantity > 1
                          ? [{ ...i, quantity: i.quantity - 1 }]
                          : []
                      )
                    )
                  }
                >
                  <Minus size={13} />
                </Button>
                <span className="w-6 text-center font-mono text-xs">
                  {line.quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  aria-label={`Increase ${line.name}`}
                  title="Increase quantity"
                  onClick={() =>
                    setCart(
                      cart.map((i) =>
                        i.id === line.id
                          ? { ...i, quantity: i.quantity + 1 }
                          : i
                      )
                    )
                  }
                >
                  <Plus size={13} />
                </Button>
              </div>
              <span className="font-mono font-semibold text-xs">
                {money(line.price * line.quantity)}
              </span>
            </div>
          </div>
        ))}

        {!cart.length && (
          <div className="empty-state">
            <ShoppingBag size={30} className="mx-auto mb-3 opacity-50" />
            No items in this order.
          </div>
        )}

        <div className="flex justify-between mt-5 mb-5 font-semibold">
          <span className="text-muted-foreground text-xs">Order total</span>
          <span className="text-xl">{money(total(cart))}</span>
        </div>

        <Button
          className="w-full h-11 text-xs"
          disabled={
            !cart.length ||
            blocked ||
            (tag?.status === "IDLE" && !table.trim())
          }
          onClick={send}
        >
          <Send className="mr-1.5 h-4 w-4" />
          Send order to tag bill
        </Button>

        {blocked && (
          <p className="text-warning text-xs mt-3">
            This bill is settled. Select another tag.
          </p>
        )}
      </div>

      {tag && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="panel-heading">Currently billed</h3>
            <span className="font-semibold text-sm">
              {money(total(tag.items))}
            </span>
          </div>
          <div className="surface overflow-hidden">
            <BillItems items={tag.items} />
          </div>
        </div>
      )}
    </section>
  );

  return (
    <Shell>
      <PageHeading
        title="Good service. Great nights."
        description="Take the next order, without missing a beat."
      >
        <span className="live-dot">Tomi A. · On shift</span>
      </PageHeading>

      <Tabs
        tabs={["Tag selection", "Menu ordering", "Active order cart"]}
        value={view}
        onChange={setView}
      />

      <div className="flex flex-wrap gap-4 items-center mb-6 pb-6 border-b border-border">
        <label className="field-label">
          Guest tag
          <select
            className="field min-w-42.5"
            aria-label="Guest tag"
            value={tagId}
            onChange={(e) => {
              setTagId(e.target.value);
              setTable("");
            }}
          >
            {state.tags.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} ·{" "}
                {t.status === "PENDING_PAYMENT" ? "PENDING" : t.status}
              </option>
            ))}
          </select>
        </label>

        <Button
          variant="outline"
          className="self-end"
          onClick={() => {
            notify(`${tagId} scanned · ${tag?.status}`);
            setView("Menu ordering");
          }}
        >
          <QrCode className="mr-1.5 h-4 w-4" />
          Simulate scan
        </Button>

        {tag && (
          <div className="self-end h-9 flex items-center gap-3">
            <StatusBadge status={tag.status} />
            <span className="text-muted-foreground text-xs flex gap-1 items-center">
              <MapPin size={13} />
              {tag.table}
            </span>
          </div>
        )}

        {tag?.status === "IDLE" && (
          <label className="field-label">
            Table / zone
            <input
              className="field"
              aria-label="Table or zone"
              placeholder="e.g. VIP Booth 02"
              value={table}
              onChange={(e) => setTable(e.target.value)}
            />
          </label>
        )}
      </div>

      {view === "Tag selection" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.tags.map((t) => (
            <Button
              variant="ghost"
              key={t.id}
              className="surface p-5 h-auto justify-between"
              onClick={() => {
                setTagId(t.id);
                setTable("");
                setView("Menu ordering");
              }}
            >
              <div className="text-left">
                <div className="font-mono font-semibold mb-2">{t.id}</div>
                <div className="text-xs text-muted-foreground mb-3">
                  {t.table} · {money(total(t.items))}
                </div>
                <StatusBadge status={t.status} />
              </div>
              <ChevronRight size={18} />
            </Button>
          ))}
        </div>
      ) : view === "Active order cart" ? (
        <div className="max-w-3xl">{cartContent}</div>
      ) : (
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
          <section>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <h2 className="panel-heading">Tonight's menu</h2>
              <SearchField
                value={search}
                onChange={setSearch}
                placeholder="Find a drink or dish…"
              />
            </div>

            <div className="flex flex-wrap gap-1 mb-5">
              {["All", ...categories].map((c) => (
                <Button
                  variant="ghost"
                  key={c}
                  className={`filter-button ${
                    c === category ? "selected" : ""
                  }`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {catalog.map((item) => (
                <div
                  className={`surface catalog-item ${
                    !item.available ? "opacity-50" : ""
                  }`}
                  key={item.id}
                >
                  <div className="flex justify-between items-start">
                    <span className="menu-symbol">
                      <MenuIcon category={item.category} />
                    </span>
                    <span
                      className={`text-[9px] ${
                        item.section === "BAR" ? "text-info" : "text-warning"
                      }`}
                    >
                      {item.section}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold">{item.name}</h3>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {item.category}
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-auto">
                    <span className="font-mono font-semibold text-sm">
                      {money(item.price)}
                    </span>
                    <Button
                      size="icon"
                      variant="secondary"
                      aria-label={`Add ${item.name}`}
                      title={`Add ${item.name}`}
                      disabled={!item.available || blocked}
                      onClick={() => add(item)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {!item.available && (
                    <span className="text-[10px] text-warning">
                      Unavailable tonight
                    </span>
                  )}
                </div>
              ))}
            </div>

            {!catalog.length && (
              <div className="empty-state">No matching menu items.</div>
            )}
          </section>

          {cartContent}
        </div>
      )}
    </Shell>
  );
}