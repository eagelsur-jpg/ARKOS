import {
  LayoutDashboard,
  FolderKanban,
  Workflow,
  Bot,
  Brain,
  ScrollText,
  Settings,
} from "lucide-react";

import { ReactNode } from "react";

type AppLayoutProps = {
  children: ReactNode;
};

const navigation = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
  },
  {
    icon: FolderKanban,
    label: "Projects",
  },
  {
    icon: Workflow,
    label: "Workflows",
  },
  {
    icon: Bot,
    label: "Agents",
  },
  {
    icon: Brain,
    label: "Memory",
  },
  {
    icon: ScrollText,
    label: "Logs",
  },
  {
    icon: Settings,
    label: "Settings",
  },
];

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="flex min-h-screen">

        <aside className="flex w-64 flex-col border-r border-zinc-800 bg-zinc-900">

          <div className="border-b border-zinc-800 p-6">
            <h1 className="text-2xl font-bold tracking-tight">
              ARKOS
            </h1>

            <p className="mt-1 text-sm text-zinc-400">
              AI Operating System
            </p>
          </div>

          <nav className="flex-1 p-4">

            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  className="mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                >
                  <Icon size={18} />

                  {item.label}
                </button>
              );
            })}

          </nav>

        </aside>

        <section className="flex flex-1 flex-col">

          <header className="flex items-center justify-between border-b border-zinc-800 px-8 py-6">

            <div>
              <h2 className="text-xl font-semibold">
                Dashboard
              </h2>

              <p className="text-sm text-zinc-400">
                Welcome back to ARKOS
              </p>
            </div>

            <div className="rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-400">
              ● Healthy
            </div>

          </header>

          <div className="flex-1 p-8">
            {children}
          </div>

        </section>

      </div>
    </main>
  );
}
