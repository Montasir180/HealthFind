import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET() {
  try {
    const database = await getDatabase();

    await database.command({ ping: 1 });

    return NextResponse.json({
      success: true,
      message: "HealthFind database connected successfully!",
      database: database.databaseName,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}