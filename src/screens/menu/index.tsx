"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Shell } from "@/components/BarpulseShell";
import { MenuIcon, PageHeading, SearchField } from "@/components/BarpulseCommon";
import { notify, useBar } from "@/components/BarpulseProvider";
import { categories, money, type Category, type MenuItem } from "@/lib/barpulse";

export function MenuWorkspace() {
  const { state, dispatch } = useBar();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [formCategory, setFormCategory] = useState<Category>("Bar Drinks");
  const [section, setSection] = useState<"BAR" | "KITCHEN">("BAR");

  function edit(item: MenuItem | null) {
    setEditing(item);
    setName(item?.name ?? "");
    setPrice(item ? String(item.price) : "");
    setFormCategory(item?.category ?? "Bar Drinks");
    setSection(item?.section ?? "BAR");
    setOpen(true);
  }

  const items = state.menu.filter(
    (i) =>
      (category === "All" || i.category === category) &&
      i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Shell>
      <PageHeading
        title="Menu & inventory"
        description="The drinks, dishes, and details that make the night."
      >
        <Button onClick={() => edit(null)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add new item
        </Button>
      </PageHeading>

      <div className="flex justify-between items-center gap-3 flex-wrap mb-5">
        <div className="flex gap-1 flex-wrap">
          {["All", ...categories].map((c) => (
            <Button
              key={c}
              variant="ghost"
              className={`filter-button ${category === c ? "selected" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search menu items…"
        />
      </div>

      <div className="surface table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>MENU ITEM</th>
              <th>CATEGORY</th>
              <th>ROUTING</th>
              <th>PRICE</th>
              <th>AVAILABILITY</th>
              <th className="text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="menu-symbol w-9 h-9">
                      <MenuIcon category={item.category} size={17} />
                    </span>
                    <span className="font-semibold">{item.name}</span>
                  </div>
                </td>
                <td className="text-muted-foreground">{item.category}</td>
                <td>
                  <span
                    className={`text-[10px] px-2 py-1 rounded ${
                      item.section === "BAR"
                        ? "text-info bg-info/10"
                        : "text-warning bg-warning/10"
                    }`}
                  >
                    {item.section}
                  </span>
                </td>
                <td className="font-semibold font-mono">{money(item.price)}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.available}
                      aria-label={`${item.name} availability`}
                      onCheckedChange={(available) => {
                        dispatch({
                          type: "menu-save",
                          item: { ...item, available },
                        });
                        notify(
                          `${item.name} ${available ? "available" : "unavailable"}`
                        );
                      }}
                    />
                    <span
                      className={`text-[10px] ${
                        item.available ? "text-success" : "text-muted-foreground"
                      }`}
                    >
                      {item.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title={`Edit ${item.name}`}
                      aria-label={`Edit ${item.name}`}
                      onClick={() => edit(item)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      title={`Delete ${item.name}`}
                      aria-label={`Delete ${item.name}`}
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!items.length && (
          <div className="empty-state">No menu items match your search.</div>
        )}
      </div>

      <p className="text-muted-foreground text-[10px] mt-4">
        {state.menu.length} menu items ·{" "}
        {state.menu.filter((i) => i.available).length} available tonight · Prices
        in NGN
      </p>

      {/* Edit / Add Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit menu item" : "Add new menu item"}
            </DialogTitle>
            <DialogDescription>
              Menu prices apply to new orders. Existing bills stay unchanged.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4 pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({
                type: "menu-save",
                item: {
                  id: editing?.id ?? crypto.randomUUID(),
                  name: name.trim(),
                  price: Number(price),
                  category: formCategory,
                  section,
                  available: editing?.available ?? true,
                },
              });
              notify(editing ? "Menu item updated" : "New menu item added");
              setOpen(false);
            }}
          >
            <label className="field-label">
              Item name
              <input
                className="field"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Passion Fruit Martini"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="field-label">
                Category
                <select
                  className="field"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as Category)}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                Section
                <select
                  className="field"
                  value={section}
                  onChange={(e) =>
                    setSection(e.target.value === "KITCHEN" ? "KITCHEN" : "BAR")
                  }
                >
                  <option value="BAR">BAR</option>
                  <option value="KITCHEN">KITCHEN</option>
                </select>
              </label>
            </div>

            <label className="field-label">
              Price (₦)
              <input
                className="field"
                type="number"
                min="1"
                step="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="6500"
              />
            </label>

            <Button
              type="submit"
              disabled={!name.trim() || Number(price) <= 0}
            >
              <Check className="mr-1.5 h-4 w-4" />
              {editing ? "Save changes" : "Add menu item"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(openState) => {
          if (!openState) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {deleting?.name}?</DialogTitle>
            <DialogDescription>
              This removes the item from new orders. Existing bills and receipts keep
              their original items.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  dispatch({ type: "menu-delete", id: deleting.id });
                  notify("Menu item removed");
                  setDeleting(null);
                }
              }}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Remove item
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}