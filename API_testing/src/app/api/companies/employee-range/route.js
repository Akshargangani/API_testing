import clientPromise from "@/app/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const min = parseInt(searchParams.get("min") || "0", 10);
    const max = searchParams.get("max") ? parseInt(searchParams.get("max"), 10) : null;

    if (isNaN(min) || (max !== null && isNaN(max))) {
      return NextResponse.json({ error: "Invalid min/max" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("test");
    const companies = db.collection("companies");

    const filter = { employeeCount: { $gte: min } };
    if (max !== null) filter.employeeCount.$lte = max;

    const results = await companies.find(filter).toArray();

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
