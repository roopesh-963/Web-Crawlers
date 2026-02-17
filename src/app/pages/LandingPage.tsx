import { Link } from "react-router";
import { ArrowRight, BookOpen, GraduationCap, Users } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_hsl(var(--primary)/0.22),transparent_55%)]" />
        <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-2xl bg-primary p-3">
              <BookOpen className="h-7 w-7 text-primary-foreground" />
            </div>
            <span className="text-2xl font-semibold">CampusShare</span>
          </div>

          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <p className="text-sm uppercase tracking-[0.18em] text-muted-foreground">
                College Learning Network
              </p>
              <h1 className="text-4xl leading-tight md:text-6xl">
                Learn together. Share faster. Grow your campus community.
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                CampusShare helps students and teachers publish resources, run classrooms,
                and collaborate in one place.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/signup">
                  <Button size="lg" className="gap-2">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline">
                    Login
                  </Button>
                </Link>
              </div>
            </div>

            <Card className="border-primary/30 bg-card/80 shadow-xl">
              <CardContent className="space-y-6 p-8">
                <div className="space-y-2">
                  <h2 className="text-2xl">Everything in one workspace</h2>
                  <p className="text-muted-foreground">
                    Built for students, teachers, and admins with dedicated dashboards.
                  </p>
                </div>
                <div className="grid gap-4">
                  <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                    <Users className="h-5 w-5 text-primary" />
                    <span>Social feed and peer collaboration</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <span>Upload, discover, and review study resources</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <span>Teacher classroom management and assignments</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <p className="text-3xl font-semibold">3 Roles</p>
              <p className="mt-2 text-muted-foreground">Student, Teacher, and Admin access modes.</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-3xl font-semibold">Resource Hub</p>
              <p className="mt-2 text-muted-foreground">Upload notes, PDFs, and materials with ratings.</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-3xl font-semibold">Campus First</p>
              <p className="mt-2 text-muted-foreground">Designed for private/public sharing by college context.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
