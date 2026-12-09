import { Shell } from "@/components/BarpulseShell";
import { PageHeading } from "@/components/BarpulseCommon";
import { pageMetadata } from "@/lib/pageHeader";
import { TagGrid } from "@/screens/Manager";

export const metadata = pageMetadata(
  "Active tags & live bills",
  "Monitor every Velvet Lounge tag and its live itemized bill."
);

export default function TagsPage() {
  return (
    <Shell>
      <PageHeading
        title="Active tags & live bills"
        description="Every guest tab, from first order to final exit."
      />
      <TagGrid full />
    </Shell>
  );
}