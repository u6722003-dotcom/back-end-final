import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { NextResponse } from "next/server";

// HANDLE CORS
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}


// GET ALL BOOKS
export async function GET(req) {

  try {

    const user = verifyToken(req);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized please login again" },
        { status: 401, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library");

    const books = await db.collection("books").find({}).toArray();

    return NextResponse.json(books, { headers: corsHeaders });

  } catch (error) {

    return NextResponse.json(
      { message: "Server error" },
      { status: 500, headers: corsHeaders }
    );

  }

}


// CREATE BOOK (ADMIN ONLY)
export async function POST(req) {

  try {

    const user = verifyToken(req);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized please login again" },
        { status: 401, headers: corsHeaders }
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Forbidden: Admin only" },
        { status: 403, headers: corsHeaders }
      );
    }

    const data = await req.json();

    const client = await getClientPromise();
    const db = client.db("library");

    await db.collection("books").insertOne({
      title: data.title,
      author: data.author,
      quantity: data.quantity,
      location: data.location
    });

    return NextResponse.json(
      { message: "Book created successfully" },
      { headers: corsHeaders }
    );

  } catch (error) {

    return NextResponse.json(
      { message: "Server error" },
      { status: 500, headers: corsHeaders }
    );

  }

}