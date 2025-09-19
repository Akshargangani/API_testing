import clientPromise from "@/app/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const { skill } = params;
    const client = await clientPromise;
    const db = client.db("test");
    const companies = db.collection("companies");

    const results = await companies
      .find({ "hiringCriteria.skills": { $regex: new RegExp(skill, "i") } })
      .toArray();

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
