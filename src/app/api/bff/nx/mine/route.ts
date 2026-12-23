import { NextRequest, NextResponse } from 'next/server';
import { resolveMine, resolveProStatus, setFeaturedForOwner } from '@/lib/nx/server';
import { verifiedSession } from '@/lib/auth/verified-session';

// GET /api/bff/nx/mine — the caller's OWN posted opportunities (C-112). Identity is derived
// from the signed session token server-side — NEVER a query param or body (P6). Also
// reconciles the owner's FEATURED flags with their LIVE subscription (NX Pro — visibility
// only, P5): a lapsed Pro clears featured on the next load; a new Pro lights it up. Honest
// empty state (no session / unreachable → []).
export async function GET(req: NextRequest) {
  const who = await verifiedSession(req.cookies);
  if (!who?.username) return NextResponse.json({ opportunities: [], isPro: false }, { status: 401 });

  const opportunities = await resolveMine(who);

  // Reconcile featured with live Pro when it has drifted (best-effort; never blocks).
  let isPro = false;
  if (opportunities.length > 0) {
    isPro = await resolveProStatus(who.token);
    if (opportunities.some((o) => Boolean(o.featured) !== isPro)) {
      await setFeaturedForOwner(who, isPro);
      opportunities.forEach((o) => { o.featured = isPro; });
    }
  }

  return NextResponse.json(
    { opportunities, isPro },
    { headers: { 'Cache-Control': 'private, max-age=30' } },
  );
}
