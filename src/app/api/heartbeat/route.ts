import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("[heartbeat] Missing Supabase environment variables")
    return NextResponse.json({ ok: false, error: "Supabase is not configured" }, { status: 500 })
  }

  try {
    const supabase = createAdminClient()
    const { error } = await supabase
      .from("app_settings")
      .select("key", { count: "exact", head: true })
      .limit(1)

    if (error) {
      console.error("[heartbeat] Supabase query failed:", error.message)
      return NextResponse.json({ ok: false, error: "Database ping failed" }, { status: 503 })
    }

    return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() })
  } catch (error) {
    console.error("[heartbeat] Unexpected error:", error)
    return NextResponse.json({ ok: false, error: "Database ping failed" }, { status: 503 })
  }
}
