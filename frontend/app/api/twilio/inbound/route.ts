const FALLBACK_TWIML = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Sorry, Kisan Sahayak is temporarily unavailable. Please try your call again shortly.</Say>
</Response>`;

function xmlResponse(twiml: string): Response {
  return new Response(twiml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
    },
  });
}

export async function POST(req: Request): Promise<Response> {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const agentId =
      process.env.ELEVENLABS_TWILIO_AGENT_ID ||
      process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

    if (!apiKey || !agentId) {
      console.error(
        "[twilio/inbound] Missing required environment variables:",
        {
          hasElevenLabsApiKey: Boolean(apiKey),
          hasElevenLabsAgentId: Boolean(agentId),
        }
      );
      return xmlResponse(FALLBACK_TWIML);
    }

    const formData = await req.formData();
    const fromRaw = formData.get("From");
    const toRaw = formData.get("To");
    const fromNumber = typeof fromRaw === "string" ? fromRaw.trim() : "";
    const toNumber = typeof toRaw === "string" ? toRaw.trim() : "";

    const response = await fetch(
      "https://api.elevenlabs.io/v1/convai/twilio/register-call",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          agent_id: agentId,
          from_number: fromNumber,
          to_number: toNumber,
          direction: "inbound",
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error(
        `[twilio/inbound] ElevenLabs register-call failed with status ${response.status}:`,
        errorBody
      );
      return xmlResponse(FALLBACK_TWIML);
    }

    const twiml = await response.text();
    if (!twiml.trim()) {
      console.error("[twilio/inbound] ElevenLabs returned an empty TwiML response.");
      return xmlResponse(FALLBACK_TWIML);
    }

    return xmlResponse(twiml);
  } catch (error) {
    console.error("[twilio/inbound] Unexpected error handling inbound call:", error);
    return xmlResponse(FALLBACK_TWIML);
  }
}
