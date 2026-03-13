import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Summary from "@/lib/models/Summary";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clerkId = searchParams.get("clerkId");

    if (!clerkId) {
      return NextResponse.json({ error: "Missing clerkId" }, { status: 400 });
    }

    await dbConnect();

    // Fetch the 5 most recent summaries for this user
    const history = await Summary.find({ clerkId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Error fetching history:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}
