import type { Metadata } from "next";
import Calendar from "@/components/Calendar";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { getCalendar } from "@/lib/eventStore";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Calendar | ${site.name}`,
  description: `Everything on at ${site.name}, month by month.`,
};

export default async function CalendarPage() {
  const { events, day } = await getCalendar();
  return (
    <>
      <SiteHeader light />
      <main data-theme="light">
        <Calendar events={events} day={day} />
      </main>
      <Footer />
    </>
  );
}
