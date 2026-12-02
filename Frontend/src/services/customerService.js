import api from "./api";

export const CUSTOMER_TYPES = [
  { value: "UNVERIFIED", label: "Unverified" },
  { value: "VERIFIED", label: "Verified" },
  { value: "B2B", label: "B2B" },
];

export const CUSTOMER_LIST_PAGES = [
  { value: "", label: "All Customers", href: "/dashboard/customers" },
  ...CUSTOMER_TYPES.map((t) => ({
    value: t.value,
    label: t.label,
    href: `/dashboard/customers/type/${t.value}`,
  })),
];

export const customerTypeLabel = (type) =>
  CUSTOMER_TYPES.find((t) => t.value === type)?.label || type || "—";

export const customerTypeColor = (type) => {
  switch (type) {
    case "VERIFIED":
      return "bg-emerald-100 text-emerald-800";
    case "B2B":
      return "bg-indigo-100 text-indigo-800";
    case "UNVERIFIED":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

export const customerListHref = (type = "") =>
  type ? `/dashboard/customers/type/${type}` : "/dashboard/customers";

export const customerService = {
  list: (params) => api.get("/admin/customers/list", { params }),
  typeCounts: () => api.get("/admin/customers/type-counts"),
  getById: (id) => api.get(`/admin/customers/details/${id}`),
  /** Only way to create a customer — convert lead */
  createFromLead: (leadId) => api.post(`/admin/customers/from-lead/${leadId}`),
  update: (id, data) => api.patch(`/admin/customers/update/${id}`, data),
  changeType: (id, data) => api.patch(`/admin/customers/type/${id}`, data),
  remove: (id) => api.delete(`/admin/customers/${id}`),
};
