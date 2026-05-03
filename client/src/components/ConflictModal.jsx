import { AlertTriangle } from "lucide-react";
import { useState } from "react";

export default function ConflictModal({
  product,
  onAccept,
  onOverwrite,
  onClose,
}) {
  const [loading, setLoading] = useState(null);

  const handle = async (action, type) => {
    setLoading(type);
    await action();
    setLoading(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <h2 className="text-base font-semibold text-stone-900">
              Price Conflict
            </h2>
          </div>
          <p className="text-sm text-stone-500 ml-11">
            <span className="font-medium text-stone-700">{product.title}</span>{" "}
            was updated on Shopify while you had a local edit pending.
          </p>
        </div>

        {/* Price comparison */}
        <div className="px-6 py-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs text-stone-400 font-mono uppercase tracking-widest mb-1">
              Your Price
            </p>
            <p className="text-2xl font-semibold text-stone-900 font-mono">
              ${Number(product.localPrice).toFixed(2)}
            </p>
            <p className="text-xs text-stone-400 mt-1">Local edit</p>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs text-red-400 font-mono uppercase tracking-widest mb-1">
              Shopify Price
            </p>
            <p className="text-2xl font-semibold text-red-800 font-mono">
              ${Number(product.shopifyPrice).toFixed(2)}
            </p>
            <p className="text-xs text-red-400 mt-1">From Shopify</p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex flex-col gap-2">
          <button
            onClick={() => handle(onOverwrite, "overwrite")}
            disabled={!!loading}
            className="w-full py-2.5 px-4 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading === "overwrite"
              ? "Pushing…"
              : `Keep $${Number(product.localPrice).toFixed(2)} — Push to Shopify`}
          </button>
          <button
            onClick={() => handle(onAccept, "accept")}
            disabled={!!loading}
            className="w-full py-2.5 px-4 rounded-xl bg-white text-stone-700 text-sm font-medium border border-stone-200 hover:bg-stone-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading === "accept"
              ? "Accepting…"
              : `Accept $${Number(product.shopifyPrice).toFixed(2)} — Use Shopify Price`}
          </button>
          <button
            onClick={onClose}
            disabled={!!loading}
            className="w-full py-2 text-xs text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
          >
            Decide later
          </button>
        </div>
      </div>
    </div>
  );
}
