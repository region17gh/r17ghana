import { createFileRoute, redirect } from "@tanstack/react-router";

// Public shortcut: anyone at an event can open /questions and land on the open question page and board.
export const Route = createFileRoute("/{-$locale}/questions")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/{-$locale}/ask", params, search: {}, statusCode: 301 }); },
});
