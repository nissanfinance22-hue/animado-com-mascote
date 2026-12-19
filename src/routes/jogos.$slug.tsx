import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/jogos/$slug")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
