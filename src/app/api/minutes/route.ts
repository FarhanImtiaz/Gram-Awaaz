import { buildMinutes } from "@/lib/server/llm";

export async function POST(request: Request) {
  try {
    const { input, meetingLanguage } = (await request.json()) as { input: unknown; meetingLanguage: string };
    return Response.json(await buildMinutes(input, meetingLanguage));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
