import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function OPTIONS(req) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req) {
  try {

    const client = await getClientPromise();
    const db = client.db("library");

    // TEMP: hardcoded user so it works fast
    const email = "admin@test.com";

    const profile = await db.collection("users").findOne({ email });

    return NextResponse.json(profile, {
      headers: corsHeaders
    });

  } catch (error) {
    return NextResponse.json(
      { error: error.toString() },
      { headers: corsHeaders }
    );
  }
}