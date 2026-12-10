import { BookOpen, GraduationCap, Handshake, ShieldCheck, Star, Users } from "lucide-react";
import { notFound } from "next/navigation";
import { Icon, type IconSize } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata = { title: "Design system", robots: { index: false, follow: false } };

const swatches = [
  { name: "primary (navy)", className: "bg-primary text-primary-foreground" },
  { name: "gold", className: "bg-gold text-gold-foreground" },
  { name: "teal", className: "bg-teal text-teal-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "muted", className: "bg-muted text-muted-foreground" },
  { name: "destructive", className: "bg-destructive text-white" },
];

const iconSizes: IconSize[] = ["sm", "md", "lg", "xl"];

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="container-page space-y-16 section-y">
      <header className="space-y-4">
        <Badge className="bg-gold text-gold-foreground">Design system preview</Badge>
        <h1 className="text-display font-extrabold text-primary">Building Bright Minds</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Body copy uses Figtree. Headings use Bricolage Grotesque. This page is only visible in
          development.
        </p>
      </header>

      <section aria-labelledby="colors" className="space-y-4">
        <h2 id="colors" className="text-headline font-bold">
          Colors
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {swatches.map((s) => (
            <div key={s.name} className={`${s.className} rounded-xl p-4 text-sm font-semibold`}>
              {s.name}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="buttons" className="space-y-4">
        <h2 id="buttons" className="text-headline font-bold">
          Buttons and form
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button className="bg-gold text-gold-foreground hover:bg-gold/90">Apply Now</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="lg">Large</Button>
          <Button size="sm">Small</Button>
        </div>
        <div className="grid max-w-md gap-2">
          <Label htmlFor="demo-name">Student name</Label>
          <Input id="demo-name" placeholder="Type here and press Tab to see the focus ring" />
        </div>
      </section>

      <section aria-labelledby="icons" className="space-y-4">
        <h2 id="icons" className="text-headline font-bold">
          Icons (stroke 1.75)
        </h2>
        <div className="flex items-end gap-6 text-primary">
          {iconSizes.map((size) => (
            <div key={size} className="flex flex-col items-center gap-1 text-xs">
              <Icon icon={GraduationCap} size={size} />
              {size}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="cards" className="space-y-4">
        <h2 id="cards" className="text-headline font-bold">
          Cards and motion
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BookOpen, title: "Quality Education" },
            { icon: ShieldCheck, title: "Safe Environment" },
            { icon: Users, title: "Caring Teachers" },
            { icon: Handshake, title: "Parent Partnership" },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <Card className="h-full shadow-soft">
                <CardHeader>
                  <span className="mb-2 inline-flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon icon={item.icon} size="lg" />
                  </span>
                  <CardTitle className="font-display text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <span className="mr-1 inline-flex align-middle text-gold">
                    <Icon icon={Star} size="sm" />
                  </span>
                  Sample supporting text.
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
