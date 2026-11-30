
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import AdminSidebar from "../../component/admin/AdminSidebar.jsx";
import PharmistNavBar from "../../component/PharmistNavBar.jsx";
import PharmacistLayout from "./PharmacistLayout.jsx";
import api from "../../api/api.js";

const emptyForm = {
  name: "",
  brand: "",
  genericName: "",
  manufacturer: "",
  description: "",
  category: "",
  subCategory: "",
  price: "",
  mrp: "",
  stockQuantity: "",
  dosageForm: "",
  prescriptionRequired: false,
  expiryDate: "",
  image: "",
  featured: false,
  active: true,
};

const EditMedicine = () => {
  const { medicineId } = useParams();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const isPharmacist = user?.role === "pharmacist";
  const returnPath = isPharmacist ? "/pharmacist/inventory" : "/admin/medicines";

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch medicine and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [medicineRes, categoryRes] = await Promise.all([
          api.get(`/medicines/${medicineId}`),
          api.get("/categories"),
        ]);

        const medicine = medicineRes.data.medicine;

        setForm({
          ...emptyForm,
          ...medicine,
          category: medicine.category?._id || medicine.category,
          expiryDate: medicine.expiryDate?.slice(0, 10) || "",
        });

        setCategories(categoryRes.data.categories);
      } catch (err) {
        setError("Unable to load medicine.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [medicineId]);

  // Handle all input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Update medicine
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.patch(`/medicines/${medicineId}`, {
        ...form,
        price: Number(form.price),
        mrp: Number(form.mrp),
        stockQuantity: Number(form.stockQuantity),
      });

      navigate(returnPath, {
        state: { success: "Medicine updated successfully." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update medicine.");
    } finally {
      setSaving(false);
    }
  };

  const formContent = (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#64748B]">Catalog / Medicine {medicineId}</p>
          <h1 className="mt-1 text-2xl font-bold text-[#17324D]">Edit medicine</h1>
        </div>

        <Link to={returnPath} className="text-sm font-semibold text-[#15966F] hover:underline">
          Back to medicines
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">
          Loading medicine...
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#E2EDF1] bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">

            <label className="text-sm font-medium text-[#17324D]">
              Medicine name *
              <input name="name" value={form.name} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Brand *
              <input name="brand" value={form.brand} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Generic name
              <input name="genericName" value={form.genericName} onChange={handleChange} className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Manufacturer *
              <input name="manufacturer" value={form.manufacturer} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Category *
              <select name="category" value={form.category} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border bg-white px-3">
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Subcategory
              <input name="subCategory" value={form.subCategory} onChange={handleChange} className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Price *
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              MRP *
              <input name="mrp" type="number" min="0" step="0.01" value={form.mrp} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Stock quantity *
              <input name="stockQuantity" type="number" min="0" step="1" value={form.stockQuantity} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Dosage form
              <select name="dosageForm" value={form.dosageForm} onChange={handleChange} className="mt-2 h-11 w-full rounded-lg border bg-white px-3">
                <option value="">Not specified</option>
                {["Tablet", "Capsule", "Syrup", "Injection", "Cream", "Ointment", "Drops", "Powder", "Other"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-[#17324D]">
              Expiry date *
              <input name="expiryDate" type="date" value={form.expiryDate} onChange={handleChange} required className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D] sm:col-span-2">
              Image URL
              <input name="image" type="url" value={form.image} onChange={handleChange} className="mt-2 h-11 w-full rounded-lg border px-3" />
            </label>

            <label className="text-sm font-medium text-[#17324D] sm:col-span-2">
              Description *
              <textarea name="description" value={form.description} onChange={handleChange} required rows={4} className="mt-2 w-full rounded-lg border p-3" />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-5 border-t pt-4">
            {[
              ["prescriptionRequired", "Prescription required"],
              ["featured", "Featured medicine"],
              ["active", "Active medicine"],
            ].map(([name, label]) => (
              <label key={name} className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name={name}
                  checked={form[name]}
                  onChange={handleChange}
                />
                {label}
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
            <Link to={returnPath} className="rounded-lg border px-4 py-2.5 text-center text-sm">
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#15966F] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );

  return isPharmacist ? (
    <PharmacistLayout>{formContent}</PharmacistLayout>
  ) : (
    <div className="min-h-screen bg-[#F5FAFC]">
      <PharmistNavBar />
      <div className="lg:flex">
        <AdminSidebar />
        <main className="min-w-0 flex-1">{formContent}</main>
      </div>
    </div>
  );
};

export default EditMedicine;
