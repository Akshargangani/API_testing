import clientPromise from "@/app/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const { location } = params;
    const client = await clientPromise;
    const db = client.db("test");
    const companies = db.collection("companies");

    const results = await companies
      .find({ location: { $regex: new RegExp(`^${location}$`, "i") } })
      .toArray();

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
