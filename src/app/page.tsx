// import Image from "next/image";

// export default function Home() {
//   return (
//     <div className=""></div>
//   );
// }


import { pageMetadata } from "@/lib/pageHeader";
import { Dashboard } from "@/screens/Manager";

export const metadata = pageMetadata(
  "Manager overview",
  "Live floor activity, lounge revenue, active tags and security alerts for Velvet Lounge & Bar."
);

export default function HomePage() {
  return <Dashboard />;
}