import { getClientPromise } from "@/lib/mongodb";
import bcrypt from "bcrypt";

export async function ensureIndexes() {
  const client = await getClientPromise();

  // DATABASE
  const db = client.db("library");

  // COLLECTIONS
  const userCollection = db.collection("users");
  const bookCollection = db.collection("books");

  // USER INDEXES
  await userCollection.createIndex({ username: 1 }, { unique: true });
  await userCollection.createIndex({ email: 1 }, { unique: true });

  // BOOK INDEX
  await bookCollection.createIndex({ title: 1 });

  // CHECK IF ADMIN EXISTS
  const admin = await userCollection.findOne({ email: "admin@test.com" });

  if (!admin) {

    const adminPassword = await bcrypt.hash("admin123", 10);
    const userPassword = await bcrypt.hash("user123", 10);

    await userCollection.insertMany([
      {
        username: "admin",
        email: "admin@test.com",
        password: adminPassword,
        role: "ADMIN"
      },
      {
        username: "user",
        email: "user@test.com",
        password: userPassword,
        role: "USER"
      }
    ]);

  }

  return true;
}