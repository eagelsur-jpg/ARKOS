export function DashboardPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl p-8">
        <h1 className="text-4xl font-bold">ARKOS</h1>

        <p className="mt-2 text-zinc-400">
          AI Operating System
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-sm text-zinc-400">Projects</h2>
            <p className="mt-3 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-sm text-zinc-400">Workflows</h2>
            <p className="mt-3 text-3xl font-bold">1</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-sm text-zinc-400">System</h2>
            <p className="mt-3 font-bold text-green-400">Healthy</p>
          </div>
        </div>
      </div>
    </main>
  );
}
