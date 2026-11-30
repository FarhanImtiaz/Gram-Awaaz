import { sarvamMock } from "@/lib/server/sarvam";
import { llmMock } from "@/lib/server/llm";
import { twilioMock } from "@/lib/server/twilio";
import { storeMode } from "@/lib/server/store";
import { connection } from "next/server";

// Tells the app which services are live and which are running as demo mocks.
export async function GET() {
  await connection(); // read env at request time, not build time
  return Response.json({
    sarvam: sarvamMock() ? "mock" : "live",
    llm: llmMock() ? "mock" : "live",
    twilio: twilioMock() ? "mock" : "live",
    store: storeMode(),
  });
}
