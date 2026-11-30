import { execSync, spawn, type ChildProcess } from "node:child_process";

function freePort(port: number) {
  try { execSync(`fuser -k ${port}/tcp`, { stdio: "ignore" }); } catch { /* nothing was listening */ }
}

// Starts the production server (run `npm run build` first) with every external
// service switched off, so the tests always exercise demo mode and never spend
// API credits.

export interface TestServer {
  url: string;
  stop: () => void;
}

export async function startServer(port: number): Promise<TestServer> {
  freePort(port); // a server left over from an earlier run would have used up the scripted speech turns
  await new Promise((r) => setTimeout(r, 500));
  const proc: ChildProcess = spawn("npx", ["next", "start", "-p", String(port)], {
    env: {
      ...process.env,
      SARVAM_API_KEY: "",
      GEMINI_API_KEY: "",
      LLM_API_KEY: "",
      SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      TWILIO_SID: "",
      TWILIO_TOKEN: "",
      TWILIO_WHATSAPP_FROM: "",
    },
    stdio: "ignore",
    detached: true,
  });
  const url = `http://localhost:${port}`;
  const stop = () => {
    try { if (proc.pid) process.kill(-proc.pid, "SIGTERM"); } catch { /* already stopped */ }
    freePort(port);
  };
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${url}/api/status`);
      if (r.ok) {
        const s = (await r.json()) as Record<string, string>;
        if (s.sarvam !== "mock" || s.llm !== "mock" || s.twilio !== "mock") {
          stop();
          throw new Error("test server is not in demo mode: " + JSON.stringify(s));
        }
        return { url, stop };
      }
    } catch (e) {
      if ((e as Error).message.startsWith("test server")) throw e;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  stop();
  throw new Error(`server did not start on port ${port} (did you run "npm run build"?)`);
}
