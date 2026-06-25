import { classifyTicket } from "@/lib/classifier";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    !body ||
    typeof body.ticket_id !== "string" ||
    typeof body.message !== "string"
  ) {
    return Response.json(
      { error: "ticket_id and message are required string fields" },
      { status: 400 }
    );
  }

  return Response.json(classifyTicket(body), { status: 200 });
}
