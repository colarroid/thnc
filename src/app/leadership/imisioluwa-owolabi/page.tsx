import PastorPage, { pastorMetadata } from "@/components/PastorPage";

const SLUG = "imisioluwa-owolabi";

export const metadata = pastorMetadata(SLUG);

export default function Page() {
  return <PastorPage slug={SLUG} />;
}
