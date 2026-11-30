import { NextResponse } from "next/server";

const TYPES = ["results_email", "inspection", "insurance", "partner", "waitlist", "report"] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Lead capture. Stores to Supabase (table `leads`, see supabase/schema.sql) when configured.
 * Consent is mandatory and stored with the lead (nLPD/nDSG). Leads are only shared with the
 * partner category the user explicitly consented to.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Requête invalide" }, { status: 400 }); }

  const type = String(body.type ?? "");
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!TYPES.includes(type as (typeof TYPES)[number])) return NextResponse.json({ error: "Type inconnu" }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 200) return NextResponse.json({ error: "E-mail invalide" }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Le consentement est requis" }, { status: 400 });

  const row = {
    type, email,
    name: String(body.name ?? "").slice(0, 100) || null,
    phone: String(body.phone ?? "").slice(0, 40) || null,
    canton: String(body.canton ?? "").slice(0, 30) || null,
    company: String(body.company ?? "").slice(0, 120) || null,
    consent: true,
    consent_text_version: "2026-11-v1",
    context: body.context ?? null,
  };

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const res = await fetch(`${url}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    });
    if (!res.ok) return NextResponse.json({ error: "Enregistrement impossible, réessayez." }, { status: 502 });
  } else if (process.env.NODE_ENV !== "production") {
    console.info("[lead:dev]", row.type, row.canton ?? "", JSON.stringify(row.context ?? {}).slice(0, 200));
  } else {
    return NextResponse.json({ error: "Service temporairement indisponible" }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
