import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/softwares")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
