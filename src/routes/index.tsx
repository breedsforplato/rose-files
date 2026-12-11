import { createFileRoute, Link } from "@tanstack/react-router";
import { Atmosphere, AudioControls } from "@/components/rose/shared";
import { Game } from "@/components/rose/Game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Rose Files — A mystery in the town of Plato" },
      { name: "description", content: "Join Detective Rose's investigation in the town of Plato." },
      { property: "og:title", content: "The Rose Files" },
      { property: "og:description", content: "A mystery awaits in the town of Plato." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <Atmosphere>
      <AudioControls />
      <Game />
      <footer className="pb-6 text-center">
        <Link to="/archive" className="font-type text-[10px] tracking-[0.3em] text-muted-foreground/30 hover:text-muted-foreground">
          FOR DETECTIVE ROSE
        </Link>
      </footer>
    </Atmosphere>
  );
}
