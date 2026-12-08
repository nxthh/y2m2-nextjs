"use client";
import * as React from "react";
import {
  useTable,
  type SortingState,
  type ColumnFiltersState,
  type ColumnVisibilityState,
} from "@tanstack/react-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { features } from "./data-table-features";
import { createColumns, type ProductTableType } from "./columns";

interface DataTableProps {
  data: ProductTableType[];
}

type ProductFormValues = {
  sku: string;
  title: string;
  price: string;
  category: string;
  stock: string;
};

const emptyFormValues: ProductFormValues = {
  sku: "",
  title: "",
  price: "",
  category: "",
  stock: "",
};

async function getResponseError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();

    if (typeof body === "object" && body !== null) {
      if ("message" in body && typeof body.message === "string") {
        return body.message;
      }
      if ("error" in body && typeof body.error === "string") {
        return body.error;
      }
    }
  } catch {
    // Use the HTTP status when the response has no JSON error body.
  }

  return `Request failed with status ${response.status}.`;
}

export function DataTable({ data }: DataTableProps) {
  const [products, setProducts] = React.useState(data);
  const [editingProduct, setEditingProduct] =
    React.useState<ProductTableType | null>(null);
  const [formValues, setFormValues] =
    React.useState<ProductFormValues>(emptyFormValues);
  const [isSaving, setIsSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const handleEdit = React.useCallback((product: ProductTableType) => {
    setActionError(null);
    setEditingProduct(product);
    setFormValues({
      sku: product.sku,
      title: product.title,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
    });
  }, []);

  const handleDelete = React.useCallback(async (product: ProductTableType) => {
    if (!window.confirm(`Delete "${product.title}"?`)) {
      return;
    }

    setActionError(null);
    setDeletingId(product.id);
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await getResponseError(response));
      }

      setProducts((current) =>
        current.filter((currentProduct) => currentProduct.id !== product.id),
      );
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete product.",
      );
    } finally {
      setDeletingId(null);
    }
  }, []);

  const columns = React.useMemo(
    () => createColumns(handleEdit, handleDelete, deletingId),
    [handleEdit, handleDelete, deletingId],
  );

  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingProduct) return;

    setActionError(null);
    setIsSaving(true);
    const updatedProduct: ProductTableType = {
      ...editingProduct,
      ...formValues,
      price: Number(formValues.price),
      stock: Number(formValues.stock),
    };

    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: updatedProduct.sku,
          title: updatedProduct.title,
          price: updatedProduct.price,
          category: updatedProduct.category,
          stock: updatedProduct.stock,
        }),
      });

      if (!response.ok) {
        throw new Error(await getResponseError(response));
      }

      setProducts((current) =>
        current.map((product) =>
          product.id === editingProduct.id ? updatedProduct : product,
        ),
      );
      setEditingProduct(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update product.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function updateFormValue(field: keyof ProductFormValues, value: string) {
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  const table = useTable({
    features,
    data: products,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div>
      {actionError && !editingProduct && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {actionError}
        </p>
      )}
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter product..."
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" className="ml-auto" />}
          >
            Columns
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="w-full overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>

      <Dialog
        open={editingProduct !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) {
            setEditingProduct(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit product</DialogTitle>
            <DialogDescription>
              Update the product details and save your changes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product-sku">SKU</Label>
              <Input
                id="product-sku"
                required
                value={formValues.sku}
                onChange={(event) => updateFormValue("sku", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-title">Title</Label>
              <Input
                id="product-title"
                required
                value={formValues.title}
                onChange={(event) =>
                  updateFormValue("title", event.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-price">Price</Label>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={formValues.price}
                onChange={(event) =>
                  updateFormValue("price", event.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-category">Category</Label>
              <Input
                id="product-category"
                required
                value={formValues.category}
                onChange={(event) =>
                  updateFormValue("category", event.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-stock">Stock quantity</Label>
              <Input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                required
                value={formValues.stock}
                onChange={(event) =>
                  updateFormValue("stock", event.target.value)
                }
              />
            </div>
            {actionError && (
              <p role="alert" className="text-sm text-destructive">
                {actionError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => setEditingProduct(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
