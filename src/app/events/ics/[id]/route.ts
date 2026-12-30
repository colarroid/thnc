import { calendarFile } from "@/lib/addToCalendar";
import { getEvents } from "@/lib/eventStore";
import { serviceById } from "@/lib/service";

/** An event, or a live service, as a calendar file, for "Add to calendar". */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = serviceById(id) ?? (await getEvents()).find((e) => e.id === id);
  if (!event) return new Response("No such event", { status: 404 });
  return new Response(calendarFile(event), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="hope-nation-event.ics"',
    },
  });
}
