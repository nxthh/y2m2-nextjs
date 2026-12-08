import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: number | string }>;
  },
) {
  const { id } = await params;
  console.log(`===> ProId: `, id);

  const response = await fetch(`${process.env.DUMMY_BASE_URL}/products/${id}`);
  const product = await response.json();
  console.log(`===> Product: `, product);

  return NextResponse.json(product);
}

export async function PATCH(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: number | string }>;
  },
) {
  const { id } = await params;
  const updates = await req.json();
  const response = await fetch(`${process.env.DUMMY_BASE_URL}/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const product = await response.json();

  return NextResponse.json(product, { status: response.status });
}

export async function DELETE(
  _req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: number | string }>;
  },
) {
  const { id } = await params;
  const response = await fetch(`${process.env.DUMMY_BASE_URL}/products/${id}`, {
    method: "DELETE",
  });
  const result = await response.json();

  return NextResponse.json(result, { status: response.status });
}
