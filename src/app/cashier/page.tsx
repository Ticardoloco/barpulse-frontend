import { pageMetadata } from "@/lib/pageHeader";
import { CashierWorkspace } from "@/screens/cashier";

export const metadata = pageMetadata(
  "Cashier portal",
  "Adjust open lounge bills, settle payments and review naira receipts."
);

export default function CashierPage() {
  return <CashierWorkspace />;
}