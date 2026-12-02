import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Eye, Filter, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Pager } from "../../components/ui/Pager";
import { Can } from "../../components/auth/Can";
import { cn } from "../../utils/cn";
import {
  customerService,
  CUSTOMER_TYPES,
  CUSTOMER_LIST_PAGES,
  customerTypeLabel,
  customerTypeColor,
  customerListHref,
} from "../../services/customerService";

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest" },
  { value: "createdAt:asc", label: "Oldest" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "customerId:asc", label: "ID A–Z" },
  { value: "type:asc", label: "Type A–Z" },
];

const emptyFilters = () => ({
  search: "",
  type: "",
  companyName: "",
  gstin: "",
  createdFrom: "",
  createdTo: "",
  sort: "createdAt:desc",
});

export function Customers() {
  const { type: typeParam } = useParams();
  const navigate = useNavigate();

  const lockedType = useMemo(() => {
    if (!typeParam) return "";
    return CUSTOMER_TYPES.some((t) => t.value === typeParam) ? typeParam : "";
  }, [typeParam]);

  const pageMeta = useMemo(() => {
    if (lockedType) {
      return {
        title: customerTypeLabel(lockedType),
        subtitle: `Lead se convert hue “${customerTypeLabel(lockedType)}” customers.`,
      };
    }
    return {
      title: "All Customers",
      subtitle: "Sirf lead se convert — Unverified / Verified / B2B filter.",
    };
  }, [lockedType]);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [counts, setCounts] = useState({ ALL: 0, UNVERIFIED: 0, VERIFIED: 0, B2B: 0 });

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(emptyFilters());
    setPage(1);
  };

  const loadCounts = async () => {
    try {
      const res = await customerService.typeCounts();
      setCounts(res.data.data || { ALL: 0, UNVERIFIED: 0, VERIFIED: 0, B2B: 0 });
    } catch {
      /* ignore */
    }
  };

  const load = async () => {
    try {
      setLoading(true);
      const [sortBy, sortOrder] = String(filters.sort || "createdAt:desc").split(":");
      const params = {
        page,
        limit,
        search: filters.search || undefined,
        type: lockedType || filters.type || undefined,
        companyName: filters.companyName || undefined,
        gstin: filters.gstin || undefined,
        createdFrom: filters.createdFrom || undefined,
        createdTo: filters.createdTo || undefined,
        sortBy,
        sortOrder,
      };
      const res = await customerService.list(params);
      setRows(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCounts();
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, lockedType, filters.type, filters.companyName, filters.gstin, filters.createdFrom, filters.createdTo, filters.sort]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete customer "${row.name}" (${row.customerId})?`)) return;
    try {
      await customerService.remove(row._id);
      toast.success("Customer deleted");
      load();
      loadCounts();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="ui-page-title">{pageMeta.title}</h1>
          <p className="ui-page-subtitle">{pageMeta.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="ui-select min-w-[180px]"
            value={lockedType}
            onChange={(e) => navigate(customerListHref(e.target.value))}
          >
            {CUSTOMER_LIST_PAGES.map((p) => (
              <option key={p.href} value={p.value}>
                {p.label}
                {p.value
                  ? ` (${counts[p.value] || 0})`
                  : ` (${counts.ALL || 0})`}
              </option>
            ))}
          </select>
          <Link to="/dashboard/leads">
            <Button variant="outline">Open leads</Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CUSTOMER_LIST_PAGES.map((p) => {
          const active = lockedType === p.value;
          const count = p.value ? counts[p.value] || 0 : counts.ALL || 0;
          return (
            <button
              key={p.href}
              type="button"
              onClick={() => navigate(p.href)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition",
                active
                  ? p.value
                    ? customerTypeColor(p.value)
                    : "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {p.label} · {count}
            </button>
          );
        })}
      </div>

      <div className="ui-filter-bar space-y-2.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search name, mobile, customer ID, email, company..."
              className="pl-8"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!lockedType ? (
              <select
                className={cn(
                  "ui-select w-auto min-w-[140px]",
                  filters.type && customerTypeColor(filters.type)
                )}
                value={filters.type}
                onChange={(e) => setFilter("type", e.target.value)}
              >
                <option value="">All types</option>
                {CUSTOMER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            ) : (
              <div
                className={cn(
                  "flex h-9 items-center rounded-lg px-3 text-sm font-medium",
                  customerTypeColor(lockedType)
                )}
              >
                {customerTypeLabel(lockedType)}
              </div>
            )}
            <select
              className="ui-select w-auto min-w-[140px]"
              value={filters.sort}
              onChange={(e) => setFilter("sort", e.target.value)}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowMoreFilters((v) => !v)}
            >
              <Filter className="mr-2 h-4 w-4" />
              More
            </Button>
            <Button type="button" variant="outline" onClick={clearFilters}>
              Clear
            </Button>
          </div>
        </div>

        {showMoreFilters ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Company name"
              value={filters.companyName}
              onChange={(e) => setFilter("companyName", e.target.value)}
            />
            <Input
              placeholder="GSTIN"
              value={filters.gstin}
              onChange={(e) => setFilter("gstin", e.target.value)}
            />
            <Input
              type="date"
              value={filters.createdFrom}
              onChange={(e) => setFilter("createdFrom", e.target.value)}
            />
            <Input
              type="date"
              value={filters.createdTo}
              onChange={(e) => setFilter("createdTo", e.target.value)}
            />
          </div>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted">
                    Loading customers...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted">
                    No customers yet — Lead open karke “Convert to customer” use karo
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium text-navy">{row.name}</div>
                      <div className="text-xs text-muted">{row.customerId}</div>
                      {row.email ? (
                        <div className="text-xs text-muted">{row.email}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-navy">{row.mobileNumber}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                          customerTypeColor(row.type)
                        )}
                      >
                        {customerTypeLabel(row.type)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-navy">{row.companyName || "—"}</td>
                    <td className="px-4 py-3 text-muted">
                      {row.createdAt
                        ? new Date(row.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Can permission="customers.view">
                          <Link to={`/dashboard/customers/${row._id}`}>
                            <Button type="button" variant="outline" size="sm">
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </Can>
                        <Can permission="customers.delete">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-rose-200 text-rose-700 hover:bg-rose-50"
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager
          page={page}
          pages={totalPages}
          limit={limit}
          total={total}
          onPage={setPage}
          onLimit={(n) => {
            setLimit(n);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
}
