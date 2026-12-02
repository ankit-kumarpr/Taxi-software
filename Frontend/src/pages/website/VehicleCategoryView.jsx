import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit2, Car } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { vehicleCategoryService } from "../../services/vehicleCategoryService";
import toast from "react-hot-toast";

const apiOrigin = (import.meta.env.VITE_API_URL || "").replace(/\/api\/v1\/?$/, "");

function mediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiOrigin}${url}`;
}

export function VehicleCategoryView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [row, setRow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await vehicleCategoryService.get(id);
        if (!cancelled) setRow(res.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load");
        navigate("/dashboard/website/vehicle-categories");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading…</div>;
  if (!row) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/dashboard/website/vehicle-categories"
            className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <h1 className="ui-page-title">{row.name}</h1>
          <p className="ui-page-subtitle">/{row.slug} · {row.status}</p>
        </div>
        <Link to={`/dashboard/website/vehicle-categories/${row._id}/edit`}>
          <Button>
            <Edit2 className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="aspect-[16/9] bg-slate-100">
          {row.image?.url ? (
            <img
              src={mediaUrl(row.image.url)}
              alt={row.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              <Car className="h-10 w-10" />
            </div>
          )}
        </div>
        <div className="space-y-3 p-5 text-sm">
          <p className="text-slate-600">{row.shortDescription || "—"}</p>
          <p className="whitespace-pre-wrap text-slate-700">{row.description || "No description"}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <p>
              <span className="text-slate-500">Seats:</span> {row.seats || "—"}
            </p>
            <p>
              <span className="text-slate-500">Luggage:</span> {row.luggage || "—"}
            </p>
            <p>
              <span className="text-slate-500">Sort:</span> {row.sortOrder ?? 0}
            </p>
            <p>
              <span className="text-slate-500">Fare note:</span> {row.sampleFareNote || "—"}
            </p>
          </div>
          {row.features?.length ? (
            <ul className="list-disc space-y-1 pl-5 text-slate-700">
              {row.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
