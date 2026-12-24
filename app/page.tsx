import { ScrollProgress } from "@/components/scroll-progress";
import { Header } from "@/components/header";
import { Bento } from "@/components/bento";
import { Projects } from "@/components/projects";
import { Experience } from "@/components/experience";
import { Separator } from "@/components/ui/separator";
import { getChromalineUpdate, UPDATES_REVALIDATE_SECONDS } from "@/lib/updates";

export const revalidate = UPDATES_REVALIDATE_SECONDS;

export default async function HomePage() {
  const chromalineUpdate = await getChromalineUpdate();

  return (
    <main className="bg-background text-foreground min-h-screen min-w-80 overflow-x-clip">
      <ScrollProgress className="bg-muted-foreground/60 fixed top-0 z-50 h-0.5" />

      <div className="relative mx-auto flex w-full max-w-135 flex-col items-start gap-8 px-4 pt-24 pb-28 sm:px-6 sm:pt-30 lg:w-135 lg:px-0">
        <Header />
        <Separator />
        <Projects />
        <Separator />
        <Bento chromalineUpdate={chromalineUpdate} />
        <Separator />
        <Experience />
      </div>
    </main>
  );
}
