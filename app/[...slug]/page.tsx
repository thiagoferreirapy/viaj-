import { ViajaApp } from "../viaja-app";

// Every customer and admin URL is rendered by the interactive prototype.
// Keeping a real catch-all route makes direct links and page refreshes work,
// while ViajaApp selects the correct screen from the current pathname.
export default function AppRoute() {
  return <ViajaApp />;
}
