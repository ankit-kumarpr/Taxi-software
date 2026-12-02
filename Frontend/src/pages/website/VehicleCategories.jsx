import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Edit2, Trash2, Eye, Car } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Pager } from "../../components/ui/Pager";
import {
  vehicleCategoryService,
  VEHICLE_CATEGORY_STATUSES,
} from "../../services/vehicleCategoryService";
import { cn } from "../../utils/cn";
import toast from "react-hot-toast";

const apiOrigin = (import.meta.env.VITE_API_URL || "").replace(/\/api\/v1\/?$/, "");

const statusTone = {
  DRAFT: "bg-amber-50 text-warning",
  PUBLISHED: "bg-emerald-50 text-success",
  INACTIVE: "bg-slate-100 text-muted",
};

function mediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiOrigin}${url}`;
}

export function WebsiteVehicleCategories() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchList = async () => {
    try {
      setLoading(true);
      const res = await vehicleCategoryService.list({
        search: search || undefined,
        status: statusFilter || undefined,
        page,
        limit,
      });
      setRows(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load vehicle categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, page, limit]);

  const handleStatus = async (row, status) => {
    try {
      await vehicleCategoryService.changeStatus(row._id, status);
      toast.success(`Marked ${status}`);
      fetchList();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete vehicle category "${row.name}"?`)) return;
    try {
      await vehicleCategoryService.remove(row._id);
      toast.success("Vehicle category deleted");
      fetchList();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="ui-page-title">Vehicle Categories</h1>
          <p className="ui-page-subtitle">
            Website fleet categories — Sedan, SUV, Innova, etc. Published items show on the website.
          </p>
        </div>
        <Link to="/dashboard/website/vehicle-categories/create">
          <Button>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add Category
          </Button>
        </Link>
      </div>

      <div className="ui-filter-bar flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search name, slug…"
            className="pl-8"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="ui-select w-auto min-w-[140px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All status</option>
          {VEHICLE_CATEGORY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Seats</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Order</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-slate-500">
                    No vehicle categories yet.{" "}
                    <Link
                      to="/dashboard/website/vehicle-categories/create"
                      className="text-primary hover:underline"
                    >
                      Add one
                    </Link>
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row._id} className="border-t border-slate-100">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-16 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {row.image?.url ? (
                            <img
                              src={mediaUrl(row.image.url)}
                              alt={row.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Car className="h-5 w-5 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{row.name}</p>
                          <p className="text-xs text-slate-500">/{row.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {row.seats ? `${row.seats} seats` : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          statusTone[row.status] || statusTone.DRAFT
                        )}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{row.sortOrder ?? 0}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/dashboard/website/vehicle-categories/${row._id}`}>
                          <Button variant="ghost" size="sm" title="View">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Link to={`/dashboard/website/vehicle-categories/${row._id}/edit`}>
                          <Button variant="ghost" size="sm" title="Edit">
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        {row.status !== "PUBLISHED" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Publish"
                            onClick={() => handleStatus(row, "PUBLISHED")}
                          >
                            Publish
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Unpublish"
                            onClick={() => handleStatus(row, "DRAFT")}
                          >
                            Draft
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Delete"
                          onClick={() => handleDelete(row)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pager
        page={page}
        totalPages={totalPages}
        total={total}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(v) => {
          setLimit(v);
          setPage(1);
        }}
      />
    </div>
  );
}
