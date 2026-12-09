import FaqPage from "@/features/faq/FaqPage";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Emerald Isle Manpower FAQ",
  "Answers about overseas recruitment, verifying an agency with SLBFE, employer inquiries, job applications and candidate accounts.",
  "/emerald-isle-manpower-faq",
);

export default function Page() {
  return <FaqPage />;
}
