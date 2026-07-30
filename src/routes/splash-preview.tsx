import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { IntroOverlay } from "@/components/prism/IntroOverlay";

export const Route = createFileRoute("/splash-preview")({
  head: () => ({
    meta: [
      { title: "PRISM Splash Preview — Intro Animation" },
      {
        name: "description",
        content:
          "Preview the full PRISM experience: cinematic intro animation followed by the live observatory homepage.",
      },
      { property: "og:title", content: "PRISM Splash Preview — Intro Animation" },
      {
        property: "og:description",
        content: "Watch the PRISM intro play and hand off straight into the working site.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SplashPreview,
});

function SplashPreview() {
  const navigate = useNavigate();
  return (
    <IntroOverlay force onFinish={() => navigate({ to: "/" })} />
  );
}
