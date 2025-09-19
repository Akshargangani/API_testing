import clientPromise from "@/app/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const client = await clientPromise;
    const db = client.db("test"); // change to your DB name
    const companies = db.collection("companies");

    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");
    const location = searchParams.get("location");
    const skill = searchParams.get("skill");

    const filter = {};
    if (name) filter.name = { $regex: new RegExp(`^${name}$`, "i") };
    if (location) filter.location = { $regex: new RegExp(`^${location}$`, "i") };
    if (skill) filter["hiringCriteria.skills"] = { $regex: new RegExp(`^${skill}$`, "i") };

    const total = await companies.countDocuments(filter);

    return NextResponse.json({ total });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
