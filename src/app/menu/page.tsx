
import { pageMetadata } from "@/lib/pageHeader";
import { MenuWorkspace } from "@/screens/menu";

export const metadata = pageMetadata(
  "Menu & inventory",
  "Manage lounge menu items, routing, availability and naira pricing."
);

export default function MenuPage() {
  return <MenuWorkspace />;
}