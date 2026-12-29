import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import LivePanel from "@/components/LivePanel";
import PageHead from "@/components/PageHead";
import Sermons from "@/components/Sermons";
import SiteHeader from "@/components/SiteHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Watch | ${site.name}`,
  description: `Join ${site.name} live online, and watch our latest sermons.`,
};

export const viewport: Viewport = { themeColor: "#f6f2ee" };

export default function Watch() {
  return (
    <>
      <main data-theme="light">
        <SiteHeader light />
        <PageHead
          title="Watch"
          intro="Join us live online, or catch up on our latest sermons."
        />
        <LivePanel />
        <Sermons />
      </main>
      <Footer />
    </>
  );
}
