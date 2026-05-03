import { useState } from "react";
import SyncStatusBadge from "./SyncStatusBadge";
import {
  ArrowUp,
  Box,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Image,
  Loader2,
  Pencil,
  Search,
} from "lucide-react";

function formatDate(date) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function PriceCell({ product, onEditPrice }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");

  const displayPrice =
    product.localPrice != null ? product.localPrice : product.price;

  const startEdit = () => {
    setValue(displayPrice.toFixed(2));
    setEditing(true);
  };

  const commit = () => {
    const parsed = parseFloat(value);
    if (!isNaN(parsed) && parsed >= 0 && parsed !== displayPrice) {
      onEditPrice(product._id, parsed);
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-stone-400 text-sm">$</span>
        <input
          autoFocus
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setEditing(false);
          }}
          className="w-24 px-2 py-1 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400"
        />
      </div>
    );
  }

  return (
    <button
      onClick={startEdit}
      className="group flex items-center gap-1.5 hover:bg-stone-100 px-2 py-1 rounded-lg transition-colors cursor-pointer"
    >
      <span className="text-sm font-mono text-stone-700">
        ${displayPrice.toFixed(2)}
      </span>
      {product.localPrice != null && (
        <span className="text-xs text-amber-500 font-mono">(edited)</span>
      )}
      <Pencil className="w-3 h-3 text-stone-300 group-hover:text-stone-500 transition-colors" />
    </button>
  );
}

export default function ProductTable({
  products,
  onEditPrice,
  onPush,
  onOpenConflict,
  loading,
  page,
  totalPages,
  onPageChange,
  search,
  onSearchChange,
  title,
  totalCount,
}) {
  return (
    <div className="overflow-x-auto">
      <div className="px-6 py-3 border-b border-stone-100 flex items-center justify-between bg-white">
        {/* Left Side: Title and Count */}
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-stone-800 tracking-tight">
            {title || "Products"}
          </h2>
          <span className="h-4 w-px bg-stone-200" /> {/* Vertical Divider */}
          <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider">
            {totalCount} items
          </span>
        </div>

        {/* Right Side: Search Bar */}
        <div className="relative group">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-stone-900 transition-colors"
          />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-4 py-1.5 text-xs border border-stone-200 rounded-lg w-64 bg-stone-50/50 focus:bg-white focus:ring-2 focus:ring-stone-100 focus:border-stone-400 outline-none transition-all placeholder:text-stone-400"
          />
        </div>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-stone-200">
            {["Product", "Price", "Last Synced", "Status", "Actions"].map(
              (h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-medium text-stone-900 uppercase tracking-widest font-semibold"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {products.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-16 text-center text-stone-400">
                <div className="flex flex-col items-center gap-2">
                  <Box className="w-8 h-8 text-stone-300" strokeWidth={1.5} />
                  <p className="text-sm font-medium">
                    {search ? "No results found" : "No products yet"}
                  </p>
                  {!search && (
                    <p className="text-xs">
                      Click "Sync Products" to import from Shopify
                    </p>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr
                key={product._id}
                className="hover:bg-stone-50/60 transition-colors group"
              >
                {/* Product */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-9 h-9 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center flex-shrink-0">
                        <Image
                          className="w-4 h-4 text-stone-300"
                          strokeWidth={1.5}
                        />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-stone-800 leading-tight">
                        {product.title}
                      </p>
                      <p className="text-xs text-stone-400 font-mono mt-0.5">
                        #{product.shopifyProductId}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Price */}
                <td className="px-4 py-3">
                  <PriceCell product={product} onEditPrice={onEditPrice} />
                </td>

                {/* Last synced */}
                <td className="px-4 py-3 text-stone-800 text-xs font-mono whitespace-nowrap">
                  {formatDate(product.lastSyncedAt)}
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <SyncStatusBadge status={product.syncStatus} />
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {product.syncStatus === "CONFLICT" && (
                      <button
                        onClick={() => onOpenConflict(product)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                      >
                        <HelpCircle className="w-3 h-3" />
                        Resolve
                      </button>
                    )}

                    {(product.syncStatus === "OUTDATED" ||
                      product.syncStatus === "CONFLICT") && (
                      <button
                        onClick={() => onPush(product._id)}
                        disabled={loading[product._id]}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-900 text-white hover:bg-stone-700 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {loading[product._id] ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <ArrowUp className="w-3 h-3" />
                        )}
                        {loading[product._id] ? "Pushing…" : "Push"}
                      </button>
                    )}

                    {product.syncStatus === "SYNCED" && (
                      <span className="text-xs text-stone-300 font-mono">
                        —
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="flex items-center justify-between px-6 py-4 border-t border-stone-100 bg-white">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-widest text-stone-400 font-semibold">
            page
          </span>
          <span className="text-xs text-stone-600 font-mono bg-stone-50 px-2 py-0.5 rounded border border-stone-100">
            {page} / {totalPages}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            className="flex items-center justify-center gap-2 w-24 py-2 text-[12px] font-medium rounded-lg border border-stone-200 text-stone-600 transition-all hover:bg-stone-100 hover:border-stone-300 active:scale-95 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100"
          >
            <ChevronLeft size={14} strokeWidth={2.5} />
            Prev
          </button>

          <button
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="flex items-center justify-center gap-2 w-24 py-2 text-[12px] font-medium rounded-lg border border-stone-200 text-stone-600 transition-all hover:bg-stone-100 hover:border-stone-300 active:scale-95 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100"
          >
            Next
            <ChevronRight size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
