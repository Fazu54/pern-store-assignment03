import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { useDispatch, useSelector } from 'react-redux';
import { increment, decrement, setQuantity } from '../features/counterSlice';
import { addToCart } from '../features/cartSlice';

export const STATIC_PRODUCTS = [
  { id: 1, name: 'Demo USB Hub', category: 'Electronics', price: 35, stock: 10 },
  { id: 2, name: 'Demo Keyboard', category: 'Electronics', price: 85, stock: 8 },
];

export default function ProductTable({ data = STATIC_PRODUCTS, onAdded }) {
  const [sorting, setSorting] = useState([]);
  const qty = useSelector((state) => state.counter.quantity);
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();

  const columns = useMemo(
    () => [
      { accessorKey: 'name', header: 'Product' },
      { accessorKey: 'category', header: 'Category' },
      {
        accessorKey: 'price',
        header: 'Price ($)',
        cell: ({ getValue }) => Number(getValue()).toFixed(2),
      },
      { accessorKey: 'stock', header: 'Stock' },
      {
        id: 'actions',
        header: 'Quantity & Cart',
        enableSorting: false,
        cell: ({ row }) => (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" onClick={() => dispatch(decrement())}>-</button>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => dispatch(setQuantity(e.target.value))}
              style={{ width: 52, textAlign: 'center' }}
            />
            <button type="button" onClick={() => dispatch(increment())}>+</button>
            <button
              type="button"
              onClick={async () => {
                if (!token) {
                  alert('Please login from Dashboard/Login first.');
                  return;
                }
                const res = await dispatch(
                  addToCart({ product_id: row.original.id, quantity: qty })
                );
                if (!res.error && onAdded) {
                  onAdded(`${qty}x ${row.original.name} added to cart`);
                }
              }}
            >
              Add to Cart
            </button>
          </div>
        ),
      },
    ],
    [dispatch, qty, token, onAdded]
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  return (
    <div>
      <table border="1" cellPadding="8" cellSpacing="0" width="100%">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  style={{
                    cursor: header.column.getCanSort() ? 'pointer' : 'default',
                    textAlign: 'left',
                  }}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {header.column.getIsSorted() === 'asc'
                    ? ' ▲'
                    : header.column.getIsSorted() === 'desc'
                    ? ' ▼'
                    : ''}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center' }}>
                No products found
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
        </span>
        <button
          type="button"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>
      </div>
    </div>
  );
}
