import { useState, useEffect, useCallback } from "react";
import ProductTable from "../components/ProductTable";
import ConflictModal from "../components/ConflictModal";
import * as api from "../api/products";
import { Check, Loader2, RefreshCw, Store, X } from "lucide-react";
import StatsKpi from "../components/StatsKpi";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pushLoading, setPushLoading] = useState({});
  const [conflictProduct, setConflict] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    synced: 0,
    outdated: 0,
    conflict: 0,
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const refreshStats = useCallback(async () => {
    try {
      const { data } = await api.getProductStats();
      setStats(data);
    } catch {}
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        setFetching(true);
        setStatsLoading(true);

        const [productsRes, statsRes] = await Promise.all([
          api.getProducts({
            page,
            limit: 10,
            search: debouncedSearch,
          }),
          api.getProductStats(),
        ]);

        if (ignore) return;

        setProducts(productsRes.data.products);
        setTotalPages(productsRes.data.totalPages || 1);
        setStats(statsRes.data);
      } catch {
        if (!ignore) showToast("Failed to load data", "error");
      } finally {
        if (!ignore) {
          setFetching(false);
          setStatsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, [page, debouncedSearch, refreshKey]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(search.trim());
    }, 600);

    return () => clearTimeout(t);
  }, [search]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await api.syncProducts();
      setLastSyncTime(new Date());
      setRefreshKey((k) => k + 1);
      showToast(data.message || "Sync complete");
    } catch {
      showToast("Sync failed", "error");
    } finally {
      setSyncing(false);
    }
  };

  const handleEditPrice = async (id, price) => {
    try {
      const { data } = await api.updateLocalPrice(id, price);
      setProducts((prev) => prev.map((p) => (p._id === id ? data.product : p)));
      refreshStats();
      showToast("Price updated");
    } catch {
      showToast("Failed to update price", "error");
    }
  };

  const handlePush = async (id) => {
    if (pushLoading[id]) return;

    setPushLoading((prev) => ({ ...prev, [id]: true }));

    try {
      const { data } = await api.pushToShopify(id);
      setProducts((prev) => prev.map((p) => (p._id === id ? data.product : p)));
      refreshStats();
      showToast("Price pushed to Shopify");
    } catch {
      showToast("Push failed", "error");
    } finally {
      setPushLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleAcceptShopify = async () => {
    if (!conflictProduct?._id) return;

    try {
      const { data } = await api.acceptShopifyPrice(conflictProduct._id);
      setProducts((prev) =>
        prev.map((p) => (p._id === conflictProduct._id ? data.product : p)),
      );
      refreshStats();
      showToast("Accepted Shopify price");
      setConflict(null);
    } catch {
      showToast("Action failed", "error");
    }
  };

  const handleOverwriteShopify = async () => {
    if (!conflictProduct?._id) return;

    try {
      const { data } = await api.overwriteShopify(conflictProduct._id);
      setProducts((prev) =>
        prev.map((p) => (p._id === conflictProduct._id ? data.product : p)),
      );
      refreshStats();
      showToast("Price pushed to Shopify");
      setConflict(null);
    } catch {
      showToast("Action failed", "error");
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-stone-900 flex items-center justify-center">
              <Store className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-stone-900 text-sm tracking-tight">
              Shopify Sync Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            {lastSyncTime && (
              <span className="text-xs text-stone-400 font-mono hidden sm:block">
                Last sync:{" "}
                {new Intl.DateTimeFormat("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(lastSyncTime)}
              </span>
            )}
            <button
              onClick={() => setRefreshKey((k) => k + 1)}
              disabled={fetching}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-stone-300 text-sm font-medium hover:bg-stone-100 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${fetching ? "animate-spin" : ""}`}
                strokeWidth={2.5}
              />
              {fetching ? "Refreshing…" : "Refresh"}
            </button>

            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`}
                strokeWidth={2.5}
              />
              {syncing ? "Syncing…" : "Sync Products"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI */}
        <StatsKpi counts={stats} loading={statsLoading} />

        {/* Table */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          {fetching ? (
            <div className="flex items-center justify-center py-24 gap-2 text-stone-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Loading products…</span>
            </div>
          ) : (
            <ProductTable
              products={products}
              onEditPrice={handleEditPrice}
              onPush={handlePush}
              onOpenConflict={setConflict}
              loading={pushLoading}
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              search={search}
              onSearchChange={setSearch}
              title="Products"
              totalCount={stats.total}
            />
          )}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border transition-all
          ${
            toast.type === "error"
              ? "bg-red-50 text-red-800 border-red-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          {toast.type === "error" ? (
            <X className="w-4 h-4 flex-shrink-0" />
          ) : (
            <Check className="w-4 h-4 flex-shrink-0" />
          )}
          {toast.message}
        </div>
      )}

      {/* Conflict modal */}
      {conflictProduct && (
        <ConflictModal
          product={conflictProduct}
          onAccept={handleAcceptShopify}
          onOverwrite={handleOverwriteShopify}
          onClose={() => setConflict(null)}
        />
      )}
    </div>
  );
}
