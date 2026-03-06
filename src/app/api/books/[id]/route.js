import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { verifyToken, requireAdmin } from "@/lib/auth";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

export async function OPTIONS(req) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}


// GET BOOK BY ID
export async function GET(req, { params }) {

  try {

    const user = verifyToken(req);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401, headers: corsHeaders }
      );
    }

    const client = await getClientPromise();
    const db = client.db("library");

    const book = await db.collection("books").findOne({
      _id: new ObjectId(params.id)
    });

    if (!book) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    // normal users cannot see deleted books
    if (book.status === "deleted" && user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(book, { headers: corsHeaders });

  } catch (error) {

    return NextResponse.json(
      { message: "Server error" },
      { status: 500, headers: corsHeaders }
    );

  }

}


// UPDATE BOOK
export async function PATCH(req, { params }) {

  try {

    requireAdmin(req);

    const data = await req.json();

    const client = await getClientPromise();
    const db = client.db("library");

    await db.collection("books").updateOne(
      { _id: new ObjectId(params.id) },
      { $set: data }
    );

    return NextResponse.json(
      { message: "Book updated" },
      { headers: corsHeaders }
    );

  } catch (error) {

    return NextResponse.json(
      { message: "Forbidden or server error" },
      { status: 403, headers: corsHeaders }
    );

  }

}


// DELETE BOOK (SOFT DELETE)
export async function DELETE(req, { params }) {

  try {

    requireAdmin(req);

    const client = await getClientPromise();
    const db = client.db("library");

    await db.collection("books").updateOne(
      { _id: new ObjectId(params.id) },
      { $set: { status: "deleted" } }
    );

    return NextResponse.json(
      { message: "Book deleted (soft)" },
      { headers: corsHeaders }
    );

  } catch (error) {

    return NextResponse.json(
      { message: "Forbidden or server error" },
      { status: 403, headers: corsHeaders }
    );

  }

}