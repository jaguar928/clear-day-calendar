import { Link } from "@tanstack/react-router";
import { CalendarDays, Settings, Target } from "lucide-react";

const itemClass =
  "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground transition-colors";
const activeClass = "text-primary";

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="flex shrink-0 border-t bg-card/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: activeClass }} className={itemClass}>
        <CalendarDays className="size-5" aria-hidden />
        Calendar
      </Link>
      <Link to="/progress" activeProps={{ className: activeClass }} className={itemClass}>
        <Target className="size-5" aria-hidden />
        Progress
      </Link>
      <Link to="/settings" activeProps={{ className: activeClass }} className={itemClass}>
        <Settings className="size-5" aria-hidden />
        Settings
      </Link>
    </nav>
  );
}
