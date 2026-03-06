import { getClientPromise } from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {

  try {
    const client = await getClientPromise();
    const db = client.db("library");

    const users = await db.collection("users").find().toArray();

    return NextResponse.json({
      message: "MongoDB connected!",
      users: users
    });

  } catch (error) {
    return NextResponse.json({
      message: "MongoDB connection failed",
      error: error.message
    });
  }

}