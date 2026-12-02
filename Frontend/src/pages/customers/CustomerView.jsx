import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Can } from "../../components/auth/Can";
import { cn } from "../../utils/cn";
import {
  customerService,
  CUSTOMER_TYPES,
  customerTypeLabel,
  customerTypeColor,
} from "../../services/customerService";
import { leadStatusLabel, leadStatusColor } from "../../services/leadService";
import { moneyInr } from "../../services/quotationService";

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-[13px] font-medium text-navy break-words whitespace-pre-wrap">
        {value || "—"}
      </dd>
    </div>
  );
}

export function CustomerView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [typeSaving, setTypeSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mobileNumber: "",
    email: "",
    companyName: "",
    gstin: "",
    billingAddress: "",
    notes: "",
  });
  const [nextType, setNextType] = useState("UNVERIFIED");

  const load = async () => {
    try {
      setLoading(true);
      const res = await customerService.getById(id);
      const data = res.data.data;
      setCustomer(data);
      setNextType(data.type || "UNVERIFIED");
      setForm({
        name: data.name || "",
        mobileNumber: data.mobileNumber || "",
        email: data.email || "",
        companyName: data.companyName || "",
        gstin: data.gstin || "",
        billingAddress: data.billingAddress || "",
        notes: data.notes || "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load customer");
      navigate("/dashboard/customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const saveDetails = async () => {
    try {
      setSaving(true);
      const res = await customerService.update(id, {
        name: form.name.trim(),
        mobileNumber: form.mobileNumber.trim(),
        email: form.email.trim() || null,
        companyName: form.companyName.trim(),
        gstin: form.gstin.trim(),
        billingAddress: form.billingAddress.trim(),
        notes: form.notes.trim(),
      });
      toast.success(res.data.message || "Updated");
      setCustomer((prev) => ({ ...prev, ...res.data.data }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const saveType = async () => {
    try {
      setTypeSaving(true);
      const payload = { type: nextType };
      if (nextType === "B2B") {
        payload.companyName = form.companyName.trim();
        payload.gstin = form.gstin.trim();
        payload.billingAddress = form.billingAddress.trim();
      }
      const res = await customerService.changeType(id, payload);
      toast.success(res.data.message || "Type updated");
      setCustomer((prev) => ({ ...prev, ...res.data.data }));
      setForm((prev) => ({
        ...prev,
        companyName: res.data.data.companyName || prev.companyName,
        gstin: res.data.data.gstin || prev.gstin,
        billingAddress: res.data.data.billingAddress || prev.billingAddress,
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Type change failed");
    } finally {
      setTypeSaving(false);
    }
  };

  if (loading || !customer) {
    return <p className="text-sm text-muted">Loading customer...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/dashboard/customers"
            className="mb-2 inline-flex items-center text-sm text-slate-500 hover:text-primary"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to customers
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="ui-page-title">{customer.name}</h1>
            <span className="rounded-md bg-primary-light px-2 py-0.5 text-sm font-semibold text-primary">
              {customer.customerId}
            </span>
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                customerTypeColor(customer.type)
              )}
            >
              {customerTypeLabel(customer.type)}
            </span>
          </div>
          <p className="ui-page-subtitle">
            {customer.mobileNumber}
            {customer.email ? ` · ${customer.email}` : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-navy">Details</h2>
          <Can permission="customers.edit" fallback={
            <dl className="grid gap-3 sm:grid-cols-2">
              <Info label="Name" value={customer.name} />
              <Info label="Mobile" value={customer.mobileNumber} />
              <Info label="Email" value={customer.email} />
              <Info label="Company" value={customer.companyName} />
              <Info label="GSTIN" value={customer.gstin} />
              <Info label="Billing address" value={customer.billingAddress} />
              <Info label="Notes" value={customer.notes} />
            </dl>
          }>
            <div className="space-y-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Name</label>
                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Mobile</label>
                <Input
                  value={form.mobileNumber}
                  onChange={(e) => setField("mobileNumber", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                <Input
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Company</label>
                <Input
                  value={form.companyName}
                  onChange={(e) => setField("companyName", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">GSTIN</label>
                <Input value={form.gstin} onChange={(e) => setField("gstin", e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Billing address
                </label>
                <Input
                  value={form.billingAddress}
                  onChange={(e) => setField("billingAddress", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Notes</label>
                <Input value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
              </div>
              <Button type="button" onClick={saveDetails} disabled={saving}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? "Saving..." : "Save details"}
              </Button>
            </div>
          </Can>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-navy">Type</h2>
          <Can
            permission="customers.verify"
            fallback={
              <p className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", customerTypeColor(customer.type))}>
                {customerTypeLabel(customer.type)}
              </p>
            }
          >
            <div className="space-y-2">
              <select
                className="ui-select w-full"
                value={nextType}
                onChange={(e) => setNextType(e.target.value)}
              >
                {CUSTOMER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {nextType === "B2B" ? (
                <p className="text-xs text-muted">
                  B2B needs company name — use the details form if empty.
                </p>
              ) : null}
              <Button
                type="button"
                onClick={saveType}
                disabled={typeSaving || nextType === customer.type}
              >
                {typeSaving ? "Updating..." : "Update type"}
              </Button>
            </div>
          </Can>

          <dl className="mt-4 grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <Info
              label="Source lead"
              value={
                customer.sourceLead?.leadId ? (
                  <Link
                    to={`/dashboard/leads/${customer.sourceLead._id || customer.sourceLead}`}
                    className="text-primary hover:underline"
                  >
                    {customer.sourceLead.leadId}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
            <Info
              label="Created"
              value={
                customer.createdAt
                  ? new Date(customer.createdAt).toLocaleString("en-IN")
                  : "—"
              }
            />
            <Info
              label="Verified at"
              value={
                customer.verifiedAt
                  ? new Date(customer.verifiedAt).toLocaleString("en-IN")
                  : "—"
              }
            />
          </dl>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-navy">Linked leads</h2>
        {!customer.leads?.length ? (
          <p className="text-sm text-muted">No linked leads yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-2 py-2 font-medium">Lead</th>
                  <th className="px-2 py-2 font-medium">Route</th>
                  <th className="px-2 py-2 font-medium">Status</th>
                  <th className="px-2 py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {customer.leads.map((lead) => (
                  <tr key={lead._id} className="border-b border-border last:border-0">
                    <td className="px-2 py-2">
                      <Link
                        to={`/dashboard/leads/${lead._id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {lead.leadId}
                      </Link>
                    </td>
                    <td className="px-2 py-2 text-navy">
                      {lead.pickupLocation} → {lead.dropLocation}
                    </td>
                    <td className="px-2 py-2">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          leadStatusColor(lead.status)
                        )}
                      >
                        {leadStatusLabel(lead.status)}
                      </span>
                    </td>
                    <td className="px-2 py-2">{moneyInr(lead.grandTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
