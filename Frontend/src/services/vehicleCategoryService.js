import api from "./api";

export const VEHICLE_CATEGORY_STATUSES = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "INACTIVE", label: "Inactive" },
];

export const vehicleCategoryService = {
  list: (params) => api.get("/admin/vehicle-categories/list", { params }),
  get: (id) => api.get(`/admin/vehicle-categories/details/${id}`),
  create: (formData) =>
    api.post("/admin/vehicle-categories/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.patch(`/admin/vehicle-categories/update/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changeStatus: (id, status) =>
    api.patch(`/admin/vehicle-categories/status/${id}`, { status }),
  remove: (id) => api.delete(`/admin/vehicle-categories/${id}`),
};
