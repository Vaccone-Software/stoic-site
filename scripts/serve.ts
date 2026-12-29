/** Serves the last `bun run build` as production does, for the scripts that check it. */
export async function serve() {
  const free = Bun.serve({ port: 0, fetch: () => new Response() });
  const port = free.port;
  await free.stop();
  const origin = `http://localhost:${port}`;
  const next = Bun.spawn(["node_modules/.bin/next", "start", "-p", `${port}`], { stdout: "ignore", stderr: "inherit" });
  for (;;) {
    if (next.exitCode !== null) throw new Error("next start stopped. Run `bun run build` first.");
    if (await fetch(origin).catch(() => undefined)) return { origin, stop: () => next.kill() };
    await Bun.sleep(100);
  }
}
