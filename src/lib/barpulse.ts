export type Status = "ACTIVE" | "PENDING_PAYMENT" | "PAID" | "IDLE";
export type Category =
  | "Bar Drinks"
  | "Spirits"
  | "Kitchen/Suya"
  | "Shisha"
  | "Soft Drinks";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  section: "BAR" | "KITCHEN";
  price: number;
  available: boolean;
};

export type LineItem = {
  id: string;
  menuId: string;
  name: string;
  section: "BAR" | "KITCHEN";
  price: number;
  quantity: number;
  time: string;
  server: string;
};

export type Tag = {
  id: string;
  status: Status;
  table: string;
  server: string;
  opened: string;
  items: LineItem[];
};

export type Receipt = {
  id: string;
  tagId: string;
  items: LineItem[];
  total: number;
  method: string;
  time: string;
};

export type Activity = {
  id: string;
  text: string;
  detail: string;
  time: string;
  kind: "order" | "payment" | "alert" | "reset";
};

export type State = {
  tags: Tag[];
  menu: MenuItem[];
  receipts: Receipt[];
  activity: Activity[];
  returns: { tagId: string; time: string }[];
  limit: number;
  plan: string;
  carts: Record<string, LineItem[]>;
};

export const money = (amount: number) => "₦" + amount.toLocaleString("en-NG");

export const total = (items: LineItem[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const categories: Category[] = [
  "Bar Drinks",
  "Spirits",
  "Kitchen/Suya",
  "Shisha",
  "Soft Drinks",
];

export const seedMenu: MenuItem[] = [
  {
    id: "m1",
    name: "Signature Mojito",
    category: "Bar Drinks",
    section: "BAR",
    price: 6500,
    available: true,
  },
  {
    id: "m2",
    name: "Long Island Iced Tea",
    category: "Bar Drinks",
    section: "BAR",
    price: 8500,
    available: true,
  },
  {
    id: "m3",
    name: "Hennessy VS",
    category: "Spirits",
    section: "BAR",
    price: 85000,
    available: true,
  },
  {
    id: "m4",
    name: "Johnnie Walker Black",
    category: "Spirits",
    section: "BAR",
    price: 65000,
    available: true,
  },
  {
    id: "m5",
    name: "Grilled Beef Suya",
    category: "Kitchen/Suya",
    section: "KITCHEN",
    price: 8000,
    available: true,
  },
  {
    id: "m6",
    name: "Peppered Chicken",
    category: "Kitchen/Suya",
    section: "KITCHEN",
    price: 12000,
    available: true,
  },
  {
    id: "m7",
    name: "Double Apple Shisha",
    category: "Shisha",
    section: "BAR",
    price: 18000,
    available: true,
  },
  {
    id: "m8",
    name: "Mint Shisha",
    category: "Shisha",
    section: "BAR",
    price: 18000,
    available: false,
  },
  {
    id: "m9",
    name: "Coca-Cola",
    category: "Soft Drinks",
    section: "BAR",
    price: 2000,
    available: true,
  },
  {
    id: "m10",
    name: "Red Bull",
    category: "Soft Drinks",
    section: "BAR",
    price: 4500,
    available: true,
  },
];

const line = (index: number, quantity: number, id: string): LineItem => {
  const menu = seedMenu[index] ?? seedMenu[0];
  if (!menu) throw new Error("Menu is empty");
  return {
    id,
    menuId: menu.id,
    name: menu.name,
    section: menu.section,
    price: menu.price,
    quantity,
    time: "21:34",
    server: "Tomi A.",
  };
};

export function initialState(): State {
  const statuses: Status[] = [
    "ACTIVE",
    "ACTIVE",
    "PENDING_PAYMENT",
    "ACTIVE",
    "PAID",
    "ACTIVE",
    "PENDING_PAYMENT",
    "PAID",
    "IDLE",
    "IDLE",
  ];

  const orders: LineItem[][] = [
    [line(0, 2, "l1"), line(4, 1, "l2")],
    [line(2, 1, "l3"), line(9, 4, "l4")],
    [line(1, 2, "l5"), line(5, 2, "l6")],
    [line(6, 1, "l7"), line(8, 2, "l8")],
    [line(0, 3, "l9"), line(4, 2, "l10")],
    [line(3, 1, "l11"), line(5, 1, "l12")],
    [line(4, 3, "l13"), line(9, 2, "l14")],
    [line(1, 2, "l15")],
    [],
    [],
  ];

  const tables = [
    "VIP Booth 01",
    "Main Lounge 04",
    "Terrace 02",
    "Main Lounge 07",
    "VIP Booth 03",
    "Terrace 05",
    "Main Lounge 02",
    "Bar Counter 01",
  ];

  const tags: Tag[] = statuses.map((status, i) => ({
    id: `TAG-${String(i + 1).padStart(3, "0")}`,
    status,
    table: status === "IDLE" ? "Unassigned" : tables[i] ?? "Unassigned",
    server: i % 2 ? "Daniel O." : "Tomi A.",
    opened: `21:${String(10 + i * 4).padStart(2, "0")}`,
    items: orders[i] ?? [],
  }));

  return {
    tags,
    menu: seedMenu.map((item) => ({ ...item })),
    receipts: tags
      .filter((t) => t.status === "PAID")
      .map((t) => ({
        id: `REC-${t.id}`,
        tagId: t.id,
        items: t.items.map((item) => ({ ...item })),
        total: total(t.items),
        method: "POS Card Reader",
        time: "22:08",
      })),
    returns: [],
    limit: 200,
    plan: "Pro",
    carts: {},
    activity: [
      {
        id: "a1",
        text: "Payment received",
        detail: "TAG-008 · POS Card Reader",
        time: "22:08",
        kind: "payment",
      },
      {
        id: "a2",
        text: "New order placed",
        detail: "TAG-006 · Daniel O.",
        time: "22:02",
        kind: "order",
      },
      {
        id: "a3",
        text: "Unpaid exit attempt",
        detail: "TAG-003 · Terrace 02",
        time: "21:58",
        kind: "alert",
      },
      {
        id: "a4",
        text: "Payment received",
        detail: "TAG-005 · POS Card Reader",
        time: "21:51",
        kind: "payment",
      },
    ],
  };
}

export type Action =
  | { type: "order"; tagId: string; items: LineItem[]; table?: string }
  | { type: "void"; tagId: string; lineId: string }
  | { type: "pending"; tagId: string }
  | { type: "pay"; tagId: string; method: string; time: string; id: string }
  | { type: "reset"; tagId: string; time: string }
  | { type: "scan"; tagId: string; time: string }
  | { type: "menu-save"; item: MenuItem }
  | { type: "menu-delete"; id: string }
  | { type: "generate"; count: number }
  | { type: "plan"; plan: string; limit: number }
  | { type: "cart"; tagId: string; items: LineItem[] };

export function reduceState(state: State, action: Action): State {
  const tag =
    "tagId" in action
      ? state.tags.find((t) => t.id === action.tagId)
      : undefined;

  const updateTag = (next: Tag): State => ({
    ...state,
    tags: state.tags.map((t) => (t.id === next.id ? next : t)),
  });

  switch (action.type) {
    case "order": {
      if (
        !tag ||
        tag.status === "PAID" ||
        !action.items.length ||
        (tag.status === "IDLE" && !action.table?.trim())
      ) {
        return state;
      }

      const nextState = updateTag({
        ...tag,
        status: "ACTIVE",
        table: action.table?.trim() || tag.table,
        server:
          tag.status === "IDLE"
            ? action.items[0]?.server ?? "Tomi A."
            : tag.server,
        opened:
          tag.status === "IDLE" ? action.items[0]?.time ?? "—" : tag.opened,
        items: [...tag.items, ...action.items],
      });

      return {
        ...nextState,
        carts: { ...state.carts, [tag.id]: [] },
        activity: [
          {
            id: action.items[0]?.id ?? "order",
            text: "New order placed",
            detail: `${tag.id} · ${action.items.length} items`,
            time: action.items[0]?.time ?? "",
            kind: "order" as const,
          },
          ...state.activity,
        ].slice(0, 20),
      };
    }

    case "void":
      if (!tag || tag.status === "PAID" || tag.status === "IDLE") {
        return state;
      }
      return updateTag({
        ...tag,
        items: tag.items.filter((i) => i.id !== action.lineId),
      });

    case "pending":
      return tag?.status === "ACTIVE"
        ? updateTag({ ...tag, status: "PENDING_PAYMENT" })
        : state;

    case "pay": {
      if (
        !tag ||
        !["ACTIVE", "PENDING_PAYMENT"].includes(tag.status) ||
        total(tag.items) <= 0
      ) {
        return state;
      }

      const paidTotal = total(tag.items);
      return {
        ...updateTag({ ...tag, status: "PAID" }),
        receipts: [
          {
            id: action.id,
            tagId: tag.id,
            items: tag.items.map((i) => ({ ...i })),
            total: paidTotal,
            method: action.method,
            time: action.time,
          },
          ...state.receipts,
        ],
        activity: [
          {
            id: action.id,
            text: "Payment received",
            detail: `${tag.id} · ${money(paidTotal)}`,
            time: action.time,
            kind: "payment" as const,
          },
          ...state.activity,
        ].slice(0, 20),
      };
    }

    case "reset":
      if (tag?.status !== "PAID") return state;
      return {
        ...updateTag({
          ...tag,
          status: "IDLE",
          items: [],
          table: "Unassigned",
          server: "—",
          opened: "—",
        }),
        returns: [{ tagId: tag.id, time: action.time }, ...state.returns],
        activity: [
          {
            id: `${tag.id}-${action.time}`,
            text: "Tag returned & reset",
            detail: tag.id,
            time: action.time,
            kind: "reset" as const,
          },
          ...state.activity,
        ].slice(0, 20),
      };

    case "scan":
      if (!tag || !["ACTIVE", "PENDING_PAYMENT"].includes(tag.status)) {
        return state;
      }
      return {
        ...state,
        activity: [
          {
            id: `scan-${tag.id}-${action.time}`,
            text: "Unpaid exit attempt",
            detail: `${tag.id} · ${money(total(tag.items))}`,
            time: action.time,
            kind: "alert" as const,
          },
          ...state.activity,
        ].slice(0, 20),
      };

    case "menu-save":
      if (action.item.price <= 0 || !action.item.name.trim()) return state;
      return {
        ...state,
        menu: state.menu.some((i) => i.id === action.item.id)
          ? state.menu.map((i) => (i.id === action.item.id ? action.item : i))
          : [...state.menu, action.item],
      };

    case "menu-delete":
      return {
        ...state,
        menu: state.menu.filter((i) => i.id !== action.id),
      };

    case "generate": {
      if (
        !Number.isInteger(action.count) ||
        action.count <= 0 ||
        state.tags.length + action.count > state.limit
      ) {
        return state;
      }
      const nextTags: Tag[] = Array.from({ length: action.count }, (_, i) => ({
        id: `TAG-${String(state.tags.length + i + 1).padStart(3, "0")}`,
        status: "IDLE",
        table: "Unassigned",
        server: "—",
        opened: "—",
        items: [],
      }));
      return {
        ...state,
        tags: [...state.tags, ...nextTags],
      };
    }

    case "plan":
      return action.limit < state.tags.length
        ? state
        : { ...state, plan: action.plan, limit: action.limit };

    case "cart":
      if (!tag || tag.status === "PAID") return state;
      return {
        ...state,
        carts: { ...state.carts, [tag.id]: action.items },
      };
  }
}