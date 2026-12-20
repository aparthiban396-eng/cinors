import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { fetchAndSaveMetaLeadById } from "@/lib/metaLeads";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN?.trim();
  if (!expectedToken) {
    return NextResponse.json(
      { error: "META_WEBHOOK_VERIFY_TOKEN is not configured." },
      { status: 503 }
    );
  }

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

interface MetaWebhookBody {
  entry?: {
    changes?: {
      field?: string;
      value?: {
        leadgen_id?: string;
      };
    }[];
  }[];
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const appSecret = process.env.META_APP_SECRET?.trim();

    if (appSecret) {
      const signature = req.headers.get("x-hub-signature-256") || "";
      const expectedSig =
        "sha256=" +
        crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expectedSig);
      if (
        sigBuf.length !== expBuf.length ||
        !crypto.timingSafeEqual(sigBuf, expBuf)
      ) {
        return NextResponse.json(
          { error: "Invalid webhook signature" },
          { status: 401 }
        );
      }
    }

    const payload = JSON.parse(rawBody) as MetaWebhookBody;
    const leadIds: string[] = [];

    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field === "leadgen" && change.value?.leadgen_id) {
          leadIds.push(change.value.leadgen_id);
        }
      }
    }

    let inserted = 0;
    for (const leadId of leadIds) {
      try {
        const saved = await fetchAndSaveMetaLeadById(leadId);
        if (saved) inserted += 1;
      } catch (err) {
        console.error(`[Meta Webhook Lead ${leadId} Error]`, err);
      }
    }

    return NextResponse.json({ received: leadIds.length, inserted });
  } catch (err) {
    console.error("[Meta Webhook Error]", err);
    return NextResponse.json(
      { error: "Invalid webhook payload" },
      { status: 400 }
    );
  }
}
