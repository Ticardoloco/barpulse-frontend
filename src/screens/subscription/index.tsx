"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Crown, Layers, Plus, Printer, QrCode, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Shell } from "@/components/BarpulseShell";
import { PageHeading } from "@/components/BarpulseCommon";
import { notify, useBar } from "@/components/BarpulseProvider";

export function SubscriptionWorkspace() {
  const { state, dispatch } = useBar();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(6);
  const [generated, setGenerated] = useState<string[]>([]);
  const [planChoice, setPlanChoice] = useState<{
    name: string;
    limit: number;
  } | null>(null);

  const remaining = state.limit - state.tags.length;

  function generate() {
    if (count <= 0 || !Number.isInteger(count) || count > remaining) return;
    const ids = Array.from(
      { length: count },
      (_, i) => `TAG-${String(state.tags.length + i + 1).padStart(3, "0")}`
    );
    dispatch({ type: "generate", count });
    setGenerated(ids);
    notify(`${count} QR tags registered`);
  }

  return (
    <Shell>
      <PageHeading
        title="Subscription & QR tags"
        description="A plan for your floor. A tag for every guest."
      >
        <Button
          onClick={() => {
            setOpen(true);
            setGenerated([]);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Generate QR tags
        </Button>
      </PageHeading>

      <section className="border-b border-border pb-8 mb-8">
        <div className="flex justify-between gap-4 items-center">
          <div>
            <span className="text-primary flex items-center gap-2 font-semibold">
              <Zap size={18} />
              {state.plan} plan <span className="status status-ACTIVE">ACTIVE</span>
            </span>
            <h2 className="text-2xl font-bold mt-4">
              {state.tags.length}
              <span className="text-muted-foreground text-base font-normal">
                {" "}
                / {state.limit < 100000 ? state.limit : "Unlimited"} tags registered
              </span>
            </h2>
            <p className="text-muted-foreground text-xs mt-2">
              {state.limit < 100000
                ? `${remaining} tags available on your current plan`
                : "Unlimited physical tags across your locations"}
            </p>
          </div>
          <span className="text-primary bg-primary/10 p-5 rounded-lg">
            <QrCode size={36} />
          </span>
        </div>
        <progress
          className="w-full h-2 mt-6 accent-primary"
          max={state.limit}
          value={state.tags.length}
        />
      </section>

      <h2 className="panel-heading mb-5">Made for every kind of night</h2>

      <div className="grid md:grid-cols-3 gap-5">
        {[
          {
            name: "Starter",
            limit: 50,
            icon: Layers,
            subtitle: "For intimate spaces",
            features: [
              "50 physical QR tags",
              "All four role portals",
              "Live bills & exit verification",
              "Single lounge location",
            ],
          },
          {
            name: "Pro",
            limit: 200,
            icon: Zap,
            subtitle: "For a floor that never stops",
            features: [
              "200 physical QR tags",
              "All four role portals",
              "Live bills & exit verification",
              "Menu & inventory management",
            ],
          },
          {
            name: "Enterprise",
            limit: 1000000,
            icon: Crown,
            subtitle: "For your next chapter",
            features: [
              "Unlimited physical QR tags",
              "All Pro features",
              "Multi-branch operations",
              "Dedicated account support",
            ],
          },
        ].map((plan) => (
          <div
            key={plan.name}
            className={`surface p-6 ${
              plan.name === state.plan ? "border-primary/60" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <plan.icon size={24} className="text-primary" />
              {plan.name === state.plan && (
                <span className="status status-ACTIVE">CURRENT PLAN</span>
              )}
            </div>
            <h3 className="text-xl font-bold mt-5">{plan.name}</h3>
            <p className="text-muted-foreground text-xs mt-2">{plan.subtitle}</p>
            <div className="text-3xl font-bold my-6">
              {plan.limit < 100000 ? plan.limit : "Unlimited"}
              <span className="text-xs font-normal text-muted-foreground ml-2">
                tags
              </span>
            </div>
            <div className="space-y-3 mb-7">
              {plan.features.map((f) => (
                <div className="flex gap-2 text-xs" key={f}>
                  <Check className="text-primary shrink-0" size={14} />
                  {f}
                </div>
              ))}
            </div>
            <Button
              className="w-full"
              disabled={
                plan.name === state.plan || plan.limit < state.tags.length
              }
              variant={plan.name === "Pro" ? "default" : "outline"}
              onClick={() =>
                setPlanChoice({ name: plan.name, limit: plan.limit })
              }
            >
              {plan.name === state.plan ? "Current plan" : `Select ${plan.name}`}
            </Button>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mt-9 mb-5">
        <h2 className="panel-heading">Registered tag library</h2>
        <span className="text-muted-foreground text-xs">
          {state.tags.length} physical tags
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-4">
        {state.tags.map((t) => (
          <div key={t.id} className="surface p-4 text-center">
            <div className="qr-code">
              <QRCodeSVG value={`barpulse:tag:${t.id}`} size={90} />
            </div>
            <p className="font-mono text-xs mt-3 font-semibold">{t.id}</p>
            <p className="text-muted-foreground text-[9px] mt-1">
              Velvet Lounge &amp; Bar
            </p>
          </div>
        ))}
      </div>

      {/* Generate Tags Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl dialog-scroll">
          <DialogHeader>
            <DialogTitle>Generate &amp; print QR tags</DialogTitle>
            <DialogDescription>
              {remaining} tags available · {state.plan} plan
            </DialogDescription>
          </DialogHeader>

          {!generated.length ? (
            <div className="space-y-4 pt-2">
              <label className="field-label">
                Number of new tags
                <input
                  aria-label="Number of new tags"
                  className="field"
                  type="number"
                  min="1"
                  max={Math.min(remaining, 100)}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Next tag: TAG-
                {String(state.tags.length + 1).padStart(3, "0")}
              </p>
              <Button
                disabled={
                  !Number.isInteger(count) ||
                  count <= 0 ||
                  count > remaining ||
                  count > 100
                }
                onClick={generate}
              >
                <QrCode className="mr-1.5 h-4 w-4" />
                Generate {count || ""} tags
              </Button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="print-area qr-print-grid">
                {generated.map((id) => (
                  <div key={id} className="qr-print-item">
                    <div className="qr-code">
                      <QRCodeSVG value={`barpulse:tag:${id}`} size={112} />
                    </div>
                    <p className="font-mono font-semibold text-sm">{id}</p>
                    <p className="text-xs">Velvet Lounge &amp; Bar</p>
                  </div>
                ))}
              </div>
              <Button className="no-print" onClick={() => window.print()}>
                <Printer className="mr-1.5 h-4 w-4" />
                Print tag sheet
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Plan Switch Confirmation Modal */}
      <Dialog
        open={Boolean(planChoice)}
        onOpenChange={(o) => {
          if (!o) setPlanChoice(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Switch to {planChoice?.name}?</DialogTitle>
            <DialogDescription>
              This changes the mock workspace plan. No subscription charge or real
              payment is made.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4">
            <Button
              onClick={() => {
                if (planChoice) {
                  dispatch({
                    type: "plan",
                    plan: planChoice.name,
                    limit: planChoice.limit,
                  });
                  notify(`${planChoice.name} mock plan activated`);
                  setPlanChoice(null);
                }
              }}
            >
              Confirm plan change
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}