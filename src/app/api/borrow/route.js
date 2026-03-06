import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders
  });
}

// GET /api/borrow
export async function GET(req) {
  try {
    const user = requireAuth(req);

    const client = await getClientPromise();
    const db = client.db("library");

    const requests = await db
      .collection("borrowRequests")
      .find({ userId: user.id })
      .toArray();

    return NextResponse.json(requests, {
      status: 200,
      headers: corsHeaders
    });

  } catch (err) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401, headers: corsHeaders }
    );
  }
}


// POST /api/borrow
export async function POST(req) {
  try {
    const user = requireAuth(req);

    const body = await req.json();
    const { bookId, targetDate } = body;

    if (!bookId || !targetDate) {
      return NextResponse.json(
        { message: "Missing bookId or targetDate" },
        { status: 400, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library");

    const book = await db.collection("books").findOne({
      _id: new ObjectId(bookId)
    });

    if (!book) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    let status = "INIT";

    if (book.quantity <= 0) {
      status = "CLOSE-NO-AVAILABLE-BOOK";
    }

    const newRequest = {
      userId: user.id,
      bookId: new ObjectId(bookId),
      createdAt: new Date(),
      targetDate: new Date(targetDate),
      status
    };

    await db.collection("borrowRequests").insertOne(newRequest);

    return NextResponse.json(
      { message: "Borrow request created", status },
      { status: 201, headers: corsHeaders }
    );

  } catch (err) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401, headers: corsHeaders }
    );
  }
}