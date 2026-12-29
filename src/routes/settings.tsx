import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { eraseAll, useTracker } from "@/lib/store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Daymark — Settings" },
      { name: "description", content: "Add Daymark to your home screen and manage your log." },
      { property: "og:title", content: "Daymark — Settings" },
      { property: "og:description", content: "Add Daymark to your home screen and manage your log." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { days, goal } = useTracker();
  const logged = Object.keys(days).length;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card icon={<Smartphone className="size-5" aria-hidden />} title="Add to your home screen">
        <p>
          <span className="font-medium text-foreground">iPhone:</span> open this page in Safari,
          tap Share, then Add to Home Screen.
        </p>
        <p className="mt-2">
          <span className="font-medium text-foreground">Android:</span> open this page in Chrome,
          tap the menu, then Add to Home screen or Install app.
        </p>
        <p className="mt-2">It then opens full screen from its own icon, like any other app.</p>
      </Card>

      <Card icon={<ShieldCheck className="size-5" aria-hidden />} title="Privacy">
        <p>
          Your log is kept only on this device, in this browser. There is no account and nothing
          is sent anywhere.
        </p>
        <p className="mt-2">
          Clearing this browser's site data, or removing the app from an iPhone home screen,
          erases the log. It does not carry over to another phone.
        </p>
      </Card>

      <Card icon={<Trash2 className="size-5" aria-hidden />} title="Erase everything">
        <p>Removes every logged day and your goal from this device. This cannot be undone.</p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              disabled={logged === 0 && goal === null}
              className="mt-3 h-11 rounded-xl border border-destructive/50 px-4 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-40"
            >
              Erase all data
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-sm rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Erase all data?</AlertDialogTitle>
              <AlertDialogDescription>
                {logged} logged {logged === 1 ? "day" : "days"}, your streaks, badges and goal
                will be removed from this device for good.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my log</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  eraseAll();
                  toast("Everything was erased");
                }}
              >
                Erase
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
  );
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-4 rounded-3xl bg-card p-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}
