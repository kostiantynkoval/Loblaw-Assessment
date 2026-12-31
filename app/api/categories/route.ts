import { NextResponse } from "next/server";

const FAKE_STORE_CATEGORIES_URL =
  "https://fakestoreapi.com/products/categories";

export async function GET() {
  try {
    const response = await fetch(FAKE_STORE_CATEGORIES_URL);

    if (!response.ok) {
      return NextResponse.json(
        { error: "Could not load categories." },
        { status: 502 },
      );
    }

    const data: unknown = await response.json();

    if (
      !Array.isArray(data) ||
      !data.every((item) => typeof item === "string")
    ) {
      return NextResponse.json(
        { error: "Could not load categories." },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Could not load categories." },
      { status: 502 },
    );
  }
}
