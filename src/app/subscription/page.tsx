import { pageMetadata } from "@/lib/pageHeader";
import { SubscriptionWorkspace } from "@/screens/subscription";

export const metadata = pageMetadata(
  "Subscription & QR tags",
  "Compare BarPulse tag plans and generate printable physical QR tags."
);

export default function SubscriptionPage() {
  return <SubscriptionWorkspace />;
}