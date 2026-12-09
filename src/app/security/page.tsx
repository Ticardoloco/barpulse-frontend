import { pageMetadata } from "@/lib/pageHeader";
import { SecurityWorkspace } from "@/screens/security";

export const metadata = pageMetadata(
  "Security portal",
  "Verify paid exits, hold unpaid guest tabs and reset returned tags."
);

export default function SecurityPage() {
  return <SecurityWorkspace />;
}