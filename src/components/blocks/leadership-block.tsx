import { UserRound } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { getBlockImages } from "@/lib/blocks/images";
import type { LeadershipTeamData } from "@/lib/blocks/registry";
import { getLeadershipStaff } from "@/lib/collections/queries";
import { SectionHeading } from "./section-heading";

export async function LeadershipBlock({ data }: { data: LeadershipTeamData }) {
  const people = await getLeadershipStaff();
  if (people.length === 0) return null;

  const images = await getBlockImages(
    people.flatMap((person) => (person.photoId ? [person.photoId] : [])),
  );

  return (
    <section id="team" aria-labelledby="team-heading" className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <ul className="flex flex-wrap justify-center gap-6">
          {people.map((person, index) => {
            const photo = person.photoId ? images.get(person.photoId) : undefined;
            return (
              <li
                key={person.id}
                className="w-full max-w-xs sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
              >
                <Reveal delay={(index % 3) * 0.08} className="h-full">
                  <article className="h-full rounded-3xl border bg-card p-5 text-center shadow-soft hover:shadow-lift motion-safe:transition motion-safe:hover:-translate-y-1">
                    <div className="relative mx-auto aspect-[4/5] w-44 overflow-hidden rounded-t-full rounded-b-2xl bg-secondary">
                      {photo ? (
                        <Image
                          src={photo.url}
                          alt={photo.alt}
                          fill
                          sizes="176px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid size-full place-items-center text-primary">
                          <Icon icon={UserRound} className="size-16" />
                        </div>
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold">{person.name}</h3>
                    <p className="font-semibold text-teal">{person.roleTitle}</p>
                    {person.bio && (
                      <p className="mt-3 text-sm text-muted-foreground">{person.bio}</p>
                    )}
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
