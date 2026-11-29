import { NextResponse } from "next/server";
import { requireUser, errorResponse } from "@/lib/auth";
import { panelData } from "@/lib/app/panelData";

export async function GET() {
  try { return NextResponse.json(await panelData(await requireUser())); } catch (e) { return errorResponse(e); }
}
