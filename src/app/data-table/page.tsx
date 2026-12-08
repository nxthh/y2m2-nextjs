import { ProductTableType } from "./columns";
import { DataTable } from "./data-table";

type ProductResponse = {
  products: ProductTableType[];
};

async function getData(): Promise<ProductResponse> {
  const response = await fetch(`${process.env.DUMMY_BASE_URL}/products`);

  if (!response.ok) {
    throw new Error(`Failed to load products: ${response.status}`);
  }

  return response.json();
}

export default async function DemoPage() {
  const data = await getData();

  return (
    <div className="container mx-auto py-10">
      <DataTable data={data.products} />
    </div>
  );
}
