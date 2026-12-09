"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Menu,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  Tags,
  UtensilsCrossed,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBar } from "./BarpulseProvider";

const links = [
  { href: "/", name: "Overview", icon: LayoutDashboard },
  { href: "/tags", name: "Active tags & bills", icon: Tags },
  { href: "/menu", name: "Menu & inventory", icon: UtensilsCrossed },
  { href: "/subscription", name: "Subscription & QR tags", icon: QrCode },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const { state, light, toggleTheme } = useBar();
  const pathname = usePathname();
  const router = useRouter();

  const role =
    pathname === "/waiter"
      ? "waiter"
      : pathname === "/cashier"
      ? "cashier"
      : pathname === "/security"
      ? "security"
      : "manager";

  const [mobile, setMobile] = useState(false);
  const [help, setHelp] = useState(false);
  const [alerts, setAlerts] = useState(false);

  const alertRows = state.activity.filter((a) => a.kind === "alert");

  return (
    <>
      <aside className={`app-sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="h-19.25 flex items-center justify-between px-6 border-b border-border">
          <Link href="/" className="brand">
            <Activity className="brand-icon" strokeWidth={2.7} />
            <span>
              Bar<span className="text-primary">Pulse</span>
              <span className="text-primary text-lg">.</span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </Button>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center gap-3 p-3 mb-7 rounded-md bg-secondary/60">
            <span className="grid place-items-center w-9 h-9 rounded-md bg-primary/10 text-primary">
              <Building2 size={18} />
            </span>
            <div>
              <div className="font-semibold text-xs">Velvet Lounge &amp; Bar</div>
              <div className="text-muted-foreground text-[10px] mt-1 flex items-center gap-1.5">
                <span className="live-dot" />
                Lagos, Nigeria
              </div>
            </div>
          </div>

          <p className="sidebar-label px-3 mb-3">{role} workspace</p>

          <nav className="space-y-1">
            {role === "manager" ? (
              links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobile(false)}
                  className={`sidebar-link ${pathname === l.href ? "active" : ""}`}
                >
                  <l.icon size={17} />
                  {l.name}
                  {l.href === "/tags" && (
                    <span className="ml-auto text-[10px] px-1.5 rounded bg-primary/10 text-primary">
                      {state.tags.filter((t) => t.status === "ACTIVE").length}
                    </span>
                  )}
                </Link>
              ))
            ) : (
              <Link
                href={
                  role === "waiter"
                    ? "/waiter"
                    : role === "cashier"
                    ? "/cashier"
                    : "/security"
                }
                className="sidebar-link active"
              >
                <LayoutDashboard size={17} />
                {role === "waiter"
                  ? "Orders & service"
                  : role === "cashier"
                  ? "Bills & settlements"
                  : "Exit verification"}
              </Link>
            )}
          </nav>

          <div className="mt-auto pt-12">
            <div className="p-4 border border-border rounded-md mb-5">
              <div className="flex gap-2 items-center text-primary font-semibold text-xs">
                <Zap size={15} />
                {state.plan} plan{" "}
                <span className="ml-auto text-[9px] font-normal text-muted-foreground">
                  ACTIVE
                </span>
              </div>
              <p className="text-muted-foreground text-[10px] mt-3">
                {state.tags.length} of{" "}
                {Number.isFinite(state.limit) && state.limit < 100000
                  ? state.limit
                  : "unlimited"}{" "}
                tags registered
              </p>
              <div className="h-1 mt-3 mb-4 bg-secondary rounded">
                <div className="h-full bg-primary rounded w-[5%]" />
              </div>
              <Link
                href="/subscription"
                className="text-[11px] flex items-center justify-between"
              >
                Manage subscription
                <ArrowUpRight size={13} />
              </Link>
            </div>

            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground mb-4"
              onClick={() => setHelp(true)}
            >
              <CircleHelp />
              Help &amp; support
            </Button>

            <div className="border-t border-border pt-4 flex items-center gap-3 px-2">
              <span className="h-9 w-9 rounded-full grid place-items-center bg-secondary font-semibold text-xs">
                AO
              </span>
              <div>
                <p className="text-xs font-semibold">Alex Okafor</p>
                <p className="text-muted-foreground text-[10px] mt-1 capitalize">
                  {role}
                </p>
              </div>
              <span className="ml-auto text-muted-foreground">
                <ShieldCheck size={17} />
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div className="flex items-center gap-3">
            <Button
              size="icon"
              variant="ghost"
              aria-label="Open navigation"
              className="min-[851px]:hidden"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <div>
              <div className="flex gap-2 items-center font-semibold text-xs">
                <span className="hidden sm:block text-muted-foreground">
                  <Building2 size={14} />
                </span>
                Velvet Lounge &amp; Bar
                <ChevronDown size={12} className="text-muted-foreground" />
              </div>
              <div className="text-muted-foreground text-[10px] mt-1">
                Lounge operations <span className="mx-1">/</span>
                <span className="capitalize">{role} portal</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden xl:flex items-center gap-1.5 text-[10px] rounded border border-warning/20 bg-warning/5 text-warning px-2.5 py-1.5">
              <Zap size={12} />
              {state.plan} Tier —{" "}
              {state.limit < 100000 ? `${state.limit} Tags Max` : "Unlimited Tags"}
            </span>

            <Button
              size="icon"
              variant="ghost"
              aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
              title={light ? "Dark mode" : "Light mode"}
              onClick={toggleTheme}
            >
              {light ? <Moon /> : <Sun />}
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="relative"
              aria-label="Security alerts"
              title="Security alerts"
              onClick={() => setAlerts(true)}
            >
              <Bell />
              <span className="absolute right-2 top-1.5 w-1.5 h-1.5 rounded-full bg-warning" />
            </Button>

            <div className="h-6 border-l border-border hidden sm:block" />

            <div className="relative">
              <ShieldCheck
                size={14}
                className="absolute left-3 top-3 text-primary pointer-events-none"
              />
              <select
                aria-label="Role portal"
                className="field pl-9 pr-8 text-xs font-semibold bg-primary/5 border-primary/25"
                value={role}
                onChange={(e) => {
                  const v = e.target.value;
                  router.push(
                    v === "waiter"
                      ? "/waiter"
                      : v === "cashier"
                      ? "/cashier"
                      : v === "security"
                      ? "/security"
                      : "/"
                  );
                }}
              >
                <option value="manager">Manager Portal</option>
                <option value="waiter">Waiter Portal</option>
                <option value="cashier">Cashier Portal</option>
                <option value="security">Security Portal</option>
              </select>
            </div>
          </div>
        </header>

        <main className="workspace">{children}</main>

        <footer className="app-footer">
          <span>© 2026 BarPulse · Velvet Lounge &amp; Bar</span>
          <div className="flex gap-5">
            <span className="live-dot">All systems operational</span>
            <span>Mock workspace · v1.0</span>
          </div>
        </footer>
      </div>

      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Velvet Lounge support</DialogTitle>
            <DialogDescription>
              Shift supervisor: Alex Okafor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm pt-2">
            <p>For payment disputes, contact the cashier supervisor.</p>
            <p>
              For exit holds, keep the tag and ask the cashier to verify the bill
              before returning it.
            </p>
            <p className="text-muted-foreground text-xs">
              This is a mock workspace. No real payments are processed.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={alerts} onOpenChange={setAlerts}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Exit security alerts</DialogTitle>
            <DialogDescription>
              {alertRows.length} unpaid exit attempts recorded
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            {alertRows.map((a, i) => (
              <div
                key={`${a.id}-${i}`}
                className="flex gap-3 border-b border-border pb-3"
              >
                <ShieldCheck className="text-warning shrink-0" size={18} />
                <div>
                  <p className="text-sm font-medium">{a.text}</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    {a.detail} · {a.time}
                  </p>
                </div>
              </div>
            ))}
            {!alertRows.length && (
              <p className="text-success flex gap-2 items-center text-sm">
                <Check size={16} />
                No security alerts
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}