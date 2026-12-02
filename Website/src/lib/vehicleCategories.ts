import { apiGet, mediaUrl } from "@/lib/api";

type ApiImage = { url?: string } | null;

type ApiVehicleCategory = {
  _id?: string;
  name?: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  image?: ApiImage;
  seats?: number;
  luggage?: string;
  features?: string[];
  sampleFareNote?: string;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
};

type ListResponse = {
  success?: boolean;
  data?: ApiVehicleCategory[];
  pagination?: { total?: number; pages?: number };
};

export type WebsiteVehicleCategory = {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  image: string;
  seats: number;
  luggage: string;
  features: string[];
  sampleFareNote: string;
  metaTitle: string;
  metaDescription: string;
};

function mapCategory(row: ApiVehicleCategory): WebsiteVehicleCategory {
  const name = row.name || "Vehicle";
  return {
    id: String(row._id || row.slug || name),
    name,
    slug: row.slug || "",
    summary: row.shortDescription || "",
    description: row.description || row.shortDescription || "",
    image: mediaUrl(row.image?.url) || "",
    seats: Number(row.seats) || 0,
    luggage: row.luggage || "",
    features: Array.isArray(row.features) ? row.features.filter(Boolean) : [],
    sampleFareNote: row.sampleFareNote || "Request a quote for pricing and availability",
    metaTitle: row.metaTitle || "",
    metaDescription: row.metaDescription || "",
  };
}

export async function listPublishedVehicleCategories(params?: {
  page?: number;
  limit?: number;
}) {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  const qs = q.toString();
  const res = await apiGet<ListResponse>(
    `/website/vehicle-categories/list${qs ? `?${qs}` : ""}`
  );
  const rows = res?.data || [];
  return {
    categories: rows.map(mapCategory),
    total: res?.pagination?.total || rows.length,
  };
}

export async function getPublishedVehicleCategoryBySlug(slug: string) {
  const safe = String(slug || "").trim().toLowerCase();
  if (!safe) return null;
  const res = await apiGet<{ success?: boolean; data?: ApiVehicleCategory }>(
    `/website/vehicle-categories/slug/${encodeURIComponent(safe)}`
  );
  if (!res?.data) return null;
  return mapCategory(res.data);
}

export async function getAllVehicleCategorySlugs(): Promise<string[]> {
  const { categories } = await listPublishedVehicleCategories({ page: 1, limit: 100 });
  return categories.map((c) => c.slug).filter(Boolean);
}
