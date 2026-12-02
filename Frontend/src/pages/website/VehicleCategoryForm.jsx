import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, ImagePlus, Save } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { FormField, FormSection } from "../../components/ui/FormField";
import {
  vehicleCategoryService,
  VEHICLE_CATEGORY_STATUSES,
} from "../../services/vehicleCategoryService";
import toast from "react-hot-toast";

const apiOrigin = (import.meta.env.VITE_API_URL || "").replace(/\/api\/v1\/?$/, "");

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

function mediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiOrigin}${url}`;
}

export function VehicleCategoryForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [seats, setSeats] = useState("");
  const [luggage, setLuggage] = useState("");
  const [sampleFareNote, setSampleFareNote] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [features, setFeatures] = useState([""]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImage, setExistingImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await vehicleCategoryService.get(id);
        if (cancelled) return;
        const row = res.data.data;
        setName(row.name || "");
        setSlug(row.slug || "");
        setSlugTouched(true);
        setShortDescription(row.shortDescription || "");
        setDescription(row.description || "");
        setSeats(row.seats ? String(row.seats) : "");
        setLuggage(row.luggage || "");
        setSampleFareNote(row.sampleFareNote || "");
        setSortOrder(String(row.sortOrder ?? 0));
        setMetaTitle(row.metaTitle || "");
        setMetaDescription(row.metaDescription || "");
        setStatus(row.status || "DRAFT");
        setFeatures(row.features?.length ? row.features : [""]);
        setExistingImage(row.image || null);
        if (row.image?.url) setImagePreview(mediaUrl(row.image.url));
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load category");
        navigate("/dashboard/website/vehicle-categories");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, navigate]);

  const onNameChange = (value) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const onPickImage = (file) => {
    if (!file) return;
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const validate = () => {
    if (!name.trim()) return "Name is required";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("slug", slug.trim() || slugify(name));
      fd.append("shortDescription", shortDescription.trim());
      fd.append("description", description.trim());
      fd.append("seats", seats || "0");
      fd.append("luggage", luggage.trim());
      fd.append("sampleFareNote", sampleFareNote.trim());
      fd.append("sortOrder", sortOrder || "0");
      fd.append("metaTitle", metaTitle.trim());
      fd.append("metaDescription", metaDescription.trim());
      fd.append("status", status);
      fd.append("features", JSON.stringify(features.map((f) => f.trim()).filter(Boolean)));
      if (imageFile) fd.append("image", imageFile);
      if (isEdit && removeImage) fd.append("removeImage", "true");

      if (isEdit) {
        await vehicleCategoryService.update(id, fd);
        toast.success("Vehicle category updated");
      } else {
        await vehicleCategoryService.create(fd);
        toast.success("Vehicle category created");
      }
      navigate("/dashboard/website/vehicle-categories");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading…</div>;
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/dashboard/website/vehicle-categories"
            className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <h1 className="ui-page-title">{isEdit ? "Edit Vehicle Category" : "Add Vehicle Category"}</h1>
          <p className="ui-page-subtitle">Shown on website fleet when published.</p>
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="mr-1.5 h-3.5 w-3.5" />
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>

      <FormSection title="Basic details">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Name" required>
            <Input value={name} onChange={(e) => onNameChange(e.target.value)} placeholder="Sedan" />
          </FormField>
          <FormField label="Slug">
            <Input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="sedan"
            />
          </FormField>
          <FormField label="Seats">
            <Input
              type="number"
              min="0"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              placeholder="4"
            />
          </FormField>
          <FormField label="Luggage">
            <Input
              value={luggage}
              onChange={(e) => setLuggage(e.target.value)}
              placeholder="2 large bags"
            />
          </FormField>
          <FormField label="Sort order">
            <Input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="0"
            />
          </FormField>
          <FormField label="Status">
            <select
              className="ui-select w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {VEHICLE_CATEGORY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <FormField label="Short description">
          <Input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Comfortable city & airport travel"
          />
        </FormField>
        <FormField label="Description">
          <textarea
            className="ui-textarea min-h-[100px] w-full"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full description for website detail page"
          />
        </FormField>
        <FormField label="Fare note">
          <Input
            value={sampleFareNote}
            onChange={(e) => setSampleFareNote(e.target.value)}
            placeholder="Request a quote for pricing and availability"
          />
        </FormField>
      </FormSection>

      <FormSection title="Features">
        <div className="space-y-2">
          {features.map((feature, idx) => (
            <div key={idx} className="flex gap-2">
              <Input
                value={feature}
                onChange={(e) => {
                  const next = [...features];
                  next[idx] = e.target.value;
                  setFeatures(next);
                }}
                placeholder="AC, Music system…"
              />
              <Button
                type="button"
                variant="ghost"
                onClick={() => setFeatures(features.filter((_, i) => i !== idx))}
                disabled={features.length <= 1}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setFeatures([...features, ""])}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add feature
          </Button>
        </div>
      </FormSection>

      <FormSection title="Image">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-32 w-48 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
            {imagePreview && !removeImage ? (
              <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus className="h-8 w-8 text-slate-400" />
            )}
          </div>
          <div className="space-y-2">
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => onPickImage(e.target.files?.[0])}
            />
            {(existingImage || imageFile) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview("");
                  setRemoveImage(true);
                }}
              >
                Remove image
              </Button>
            )}
          </div>
        </div>
      </FormSection>

      <FormSection title="SEO (optional)">
        <FormField label="Meta title">
          <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
        </FormField>
        <FormField label="Meta description">
          <textarea
            className="ui-textarea min-h-[80px] w-full"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
          />
        </FormField>
      </FormSection>
    </form>
  );
}
