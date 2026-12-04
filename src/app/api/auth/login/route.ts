import { NextRequest, NextResponse } from "next/server";
import { json } from "zod";

export async function POST(request: NextRequest) {
  try {
    const loginData = await request.json();
    console.log(`Register Data: `, loginData);

    // logic of login to server
    const response = await fetch(
      `${process.env.ISHOP_BASE_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      },
    );

    const responseData = await response.json();
    return NextResponse.json(responseData);
  } catch (console) {}
}
