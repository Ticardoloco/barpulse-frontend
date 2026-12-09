"use client";

import type { ReactNode } from "react";
import {
  Clock3,
  MapPin,
  Search,
  Trash2,
  User,
  Wine,
  UtensilsCrossed,
  Wind,
  GlassWater,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  money,
  total,
  type Tag,
  type Category,
  type LineItem,
} from "@/lib/barpulse";
import { clock, notify, useBar } from "./BarpulseProvider";

export function StatusBadge({ status }: { status: Tag["status"] }) {
  return (
    <span className={`status status-${status}`}>
      {status === "PENDING_PAYMENT" ? "PENDING" : status}
    </span>
  );
}

export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="text-[10px] font-semibold text-primary mb-2 uppercase flex gap-2 items-center">
          <span className="live-dot" />
          Velvet Lounge &amp; Bar
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="flex gap-2 items-center flex-wrap">{children}</div>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search tag or table…",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search size={14} className="absolute left-3 top-3 text-muted-foreground" />
      <input
        className="field pl-9 w-full sm:w-58.75 text-xs"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function MenuIcon({
  category,
  size = 24,
}: {
  category: Category;
  size?: number;
}) {
  return category === "Kitchen/Suya" ? (
    <UtensilsCrossed size={size} />
  ) : category === "Shisha" ? (
    <Wind size={size} />
  ) : category === "Soft Drinks" ? (
    <GlassWater size={size} />
  ) : (
    <Wine size={size} />
  );
}

export function BillItems({
  items,
  onVoid,
}: {
  items: LineItem[];
  onVoid?: (id: string) => void;
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>ITEM / SECTION</th>
            <th>QTY</th>
            <th>UNIT PRICE</th>
            <th>SUBTOTAL</th>
            {onVoid && <th />}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <p className="font-medium">{item.name}</p>
                <div className="text-[10px] text-muted-foreground mt-1.5">
                  {item.section} · {item.time} · {item.server}
                </div>
              </td>
              <td className="font-mono">{item.quantity}</td>
              <td>{money(item.price)}</td>
              <td className="font-semibold">
                {money(item.price * item.quantity)}
              </td>
              {onVoid && (
                <td>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Void ${item.name}`}
                    title={`Void ${item.name}`}
                    className="text-destructive"
                    onClick={() => onVoid(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && (
        <div className="empty-state">No items on this bill yet.</div>
      )}
    </div>
  );
}

export function BillModal({
  tagId,
  onClose,
}: {
  tagId: string | null;
  onClose: () => void;
}) {
  const { state, dispatch } = useBar();
  const tag = state.tags.find((t: { id: string | null; }) => t.id === tagId);

  return (
    <Dialog open={Boolean(tag)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl dialog-scroll">
        {tag && (
          <>
            <DialogHeader className="space-y-2">
              <div className="flex items-center gap-3">
                <DialogTitle>
                  {tag.id}{" "}
                  <span className="text-muted-foreground font-normal">
                    / Live bill
                  </span>
                </DialogTitle>
                <StatusBadge status={tag.status} />
              </div>
              <DialogDescription asChild>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                  <span className="flex gap-1.5 items-center">
                    <MapPin size={13} />
                    {tag.table}
                  </span>
                  <span className="flex gap-1.5 items-center">
                    <User size={13} />
                    {tag.server}
                  </span>
                  <span className="flex gap-1.5 items-center">
                    <Clock3 size={13} />
                    Opened {tag.opened}
                  </span>
                </div>
              </DialogDescription>
            </DialogHeader>

            <BillItems items={tag.items} />

            <div className="flex justify-between border-t border-border pt-4">
              <span className="text-muted-foreground">Bill total</span>
              <strong className="text-2xl">{money(total(tag.items))}</strong>
            </div>

            {tag.status === "ACTIVE" && (
              <Button
                variant="outline"
                onClick={() => {
                  dispatch({ type: "pending", tagId: tag.id });
                  notify(`${tag.id} sent to the payment queue`);
                }}
              >
                Request payment
              </Button>
            )}

            {tag.status === "PAID" && (
              <div className="text-success text-sm font-medium">
                Paid in full · Ready for exit verification
              </div>
            )}

            <div className="text-[10px] text-muted-foreground">
              All prices in NGN · Last viewed {clock()}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
}: {
  tabs: string[];
  value: string;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="workspace-tabs">
      {tabs.map((tab) => (
        <Button
          key={tab}
          variant="ghost"
          className={tab === value ? "selected" : ""}
          onClick={() => onChange(tab)}
        >
          {tab}
        </Button>
      ))}
    </div>
  );
}