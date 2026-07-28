import { AppLayout } from "@/components/layout/AppLayout";

export function DashboardPage() {
  return (
    <AppLayout>

      <div className="grid gap-6 md:grid-cols-3">

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Projects
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            0
          </h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            Workflows
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            1
          </h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <p className="text-sm text-zinc-400">
            System
          </p>

          <h2 className="mt-3 font-bold text-green-400">
            Healthy
          </h2>
        </div>

      </div>

    </AppLayout>
  );
}
