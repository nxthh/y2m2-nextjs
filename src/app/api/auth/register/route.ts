import { NextRequest, NextResponse } from "next/server";
import { json } from "zod";

export async function POST(request: NextRequest) {
  try {
    const registerData = await request.json();
    console.log(`Register Data: `, registerData);

    // logic of register to server
    const response = await fetch(
      `${process.env.ISHOP_BASE_URL}/users/user-signup?emailVerified=true`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      },
    );

    const responseData = await response.json();
    return NextResponse.json(responseData);
  } catch (console) {}
}
