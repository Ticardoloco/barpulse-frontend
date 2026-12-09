import { pageMetadata } from "@/lib/pageHeader";
import { WaiterWorkspace } from "@/screens/waiter";

export const metadata = pageMetadata(
  "Waiter portal",
  "Select guest tags, take lounge orders, manage the cart and send items to live bills."
);

export default function WaiterPage() {
  return <WaiterWorkspace />;
}