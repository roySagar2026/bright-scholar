import { CalendarPlus, MapPin } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import type { EventsListData } from "@/lib/blocks/registry";
import { getUpcomingEvents } from "@/lib/collections/events";
import { describeWhen, googleCalendarUrl } from "@/lib/events/helpers";
import { EVENT_KIND_LABELS } from "@/lib/events/kinds";
import { formatDayIst, formatMonthIst } from "@/lib/format";
import { getSiteSettings } from "@/lib/site/settings";
import { CtaLink } from "./cta-link";
import { SectionHeading } from "./section-heading";

const linkClass =
  "text-primary inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline";

export async function EventsBlock({ data }: { data: EventsListData }) {
  const [items, settings] = await Promise.all([
    getUpcomingEvents(data.filter, Number(data.count)),
    getSiteSettings(),
  ]);

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        {items.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">
            There are no upcoming dates right now. Please check back soon, or contact the school
            office.
          </p>
        ) : (
          <ul className="mx-auto grid max-w-4xl gap-4">
            {items.map((event, index) => {
              const when = describeWhen(event);
              const location = event.venue || settings.schoolName;
              const external = event.linkHref ? /^https:\/\//i.test(event.linkHref) : false;

              return (
                <li key={event.id}>
                  <Reveal delay={(index % 4) * 0.05}>
                    <article className="flex gap-4 rounded-3xl border bg-card p-4 shadow-soft sm:gap-6 sm:p-6">
                      <div
                        className="grid size-20 shrink-0 place-content-center rounded-2xl bg-primary text-center text-primary-foreground"
                        aria-hidden="true"
                      >
                        <span className="font-display text-3xl leading-none font-extrabold">
                          {formatDayIst(event.startsAt)}
                        </span>
                        <span className="text-xs font-bold tracking-wide text-gold uppercase">
                          {formatMonthIst(event.startsAt)}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">{EVENT_KIND_LABELS[event.kind]}</Badge>
                          {event.isCancelled && (
                            <Badge className="bg-destructive text-white">Cancelled</Badge>
                          )}
                        </p>
                        <h3 className="font-display text-xl font-extrabold text-primary">
                          {event.title}
                        </h3>
                        <p className="text-sm font-medium">
                          <time dateTime={event.startsAt.toISOString()}>{when.date}</time>
                          {when.time && (
                            <span className="text-muted-foreground"> · {when.time}</span>
                          )}
                        </p>
                        <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                          <Icon icon={MapPin} size="sm" className="mt-0.5" />
                          {location}
                        </p>
                        {event.description && <p>{event.description}</p>}

                        {(event.linkHref || !event.isCancelled) && (
                          <div className="flex flex-wrap gap-x-5 pt-1">
                            {event.linkHref &&
                              (external ? (
                                <a
                                  href={event.linkHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={linkClass}
                                >
                                  More information
                                </a>
                              ) : (
                                <Link href={event.linkHref} className={linkClass}>
                                  More information
                                </Link>
                              ))}
                            {!event.isCancelled && (
                              <a
                                href={googleCalendarUrl({
                                  startsAt: event.startsAt,
                                  endsAt: event.endsAt,
                                  isAllDay: event.isAllDay,
                                  title: event.title,
                                  description: event.description,
                                  location,
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={linkClass}
                              >
                                <Icon icon={CalendarPlus} size="sm" /> Add to Google Calendar
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-10 text-center">
          <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
        </div>
      </div>
    </section>
  );
}
