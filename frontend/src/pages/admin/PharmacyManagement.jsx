
import { useEffect, useState } from "react";
import { Building2, CheckCircle2, Clock3, X, XCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import AdminSidebar from "../../component/admin/AdminSidebar.jsx";
import CategoryStats from "../../component/admin/CategoryStats.jsx";
import PharmacyTable from "../../component/admin/PharmacyTable.jsx";
import PharmistNavBar from "../../component/PharmistNavBar.jsx";
import api from "../../api/api.js";

import {
  getAllPharmacies,
  getPharmacyStats,
  setPharmacyLoading,
  setPharmacyError,
  updatePharmacy,
} from "../../redux/pharmacyManagment.js";

const statusOptions = ["all", "pending", "approved", "rejected"];

const PharmacyManagement = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [updatingPharmacyId, setUpdatingPharmacyId] = useState(null);

  const dispatch = useDispatch();

  const { pharmacies, pharmaciesStats, loading, error } = useSelector(
    (state) => state.pharmacy
  );

  
  useEffect(() => {
    const fetchData = async () => {
      dispatch(setPharmacyLoading(true));
      dispatch(setPharmacyError(null));

      try {
        const [pharmacyResponse, statsResponse] = await Promise.all([
          api.get("/admin/pharmacies"),
          api.get("/admin/pharmacies/stats"),
        ]);

        dispatch(getAllPharmacies(pharmacyResponse.data.pharmacies));
        dispatch(getPharmacyStats(statsResponse.data.stats));
      } catch {
        dispatch(setPharmacyError("Unable to load pharmacy data."));
      } finally {
        dispatch(setPharmacyLoading(false));
      }
    };

    fetchData();
  }, [dispatch]);

  // Search and status filtering
  const filteredPharmacies = pharmacies.filter((pharmacy) => {
  const query = search.trim().toLowerCase();

  return (
    (
      pharmacy.name?.toLowerCase().includes(query) ||
      pharmacy.email?.toLowerCase().includes(query) ||
      pharmacy.phone?.toLowerCase().includes(query) ||
      pharmacy.address?.toLowerCase().includes(query) ||
      pharmacy.licenseNumber?.toLowerCase().includes(query)
    ) &&
    (statusFilter === "all" || pharmacy.status === statusFilter)
  );
});

  // Approve or reject pharmacy
  const updatePharmacyStatus = async (pharmacy, action) => {
  setUpdatingPharmacyId(pharmacy._id);

  try {
    const response = await api.patch(
      `/admin/pharmacies/${pharmacy._id}/${action}`
    );

    const updatedPharmacy = response.data.pharmacy;

    dispatch(updatePharmacy(updatedPharmacy));

    if (selectedPharmacy?._id === updatedPharmacy._id) {
      setSelectedPharmacy(updatedPharmacy);
    }

    const stats = await api.get("/admin/pharmacies/stats");
    dispatch(getPharmacyStats(stats.data.stats));

  } catch {
    dispatch(setPharmacyError("Unable to update pharmacy status."));
  }

  setUpdatingPharmacyId(null);
};
  // View pharmacy details
  const viewPharmacy = async (id) => {
    try {
      const response = await api.get(`/admin/pharmacies/${id}`);
      setSelectedPharmacy(response.data.pharmacy);
    } catch {
      dispatch(setPharmacyError("Unable to load pharmacy details."));
    }
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "Not provided";

  const pharmacyStats = [
    {
      title: "Total Pharmacies",
      value: pharmaciesStats.totalPharmacies,
      icon: Building2,
      color: "text-[#237DA8]",
      bg: "bg-[#EDF7FC]",
    },
    {
      title: "Pending",
      value: pharmaciesStats.pendingPharmacies,
      icon: Clock3,
      color: "text-[#D97706]",
      bg: "bg-amber-50",
    },
    {
      title: "Approved",
      value: pharmaciesStats.approvedPharmacies,
      icon: CheckCircle2,
      color: "text-[#15966F]",
      bg: "bg-[#E5F6F0]",
    },
    {
      title: "Rejected",
      value: pharmaciesStats.rejectedPharmacies,
      icon: XCircle,
      color: "text-red-700",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F5FAFC]">
      <PharmistNavBar />

      <div className="lg:flex">
        <AdminSidebar />

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">

            <header>
              <p className="text-sm font-medium text-[#15966F]">
                Partner management
              </p>

              <h1 className="mt-1 text-2xl font-bold text-[#17324D]">
                Pharmacy Management
              </h1>

              <p className="mt-2 text-sm text-[#718096]">
                Review registrations, verify licenses, and manage pharmacy status.
              </p>
            </header>

            <CategoryStats
              stats={pharmacyStats}
              loading={loading}
              columns={4}
            />

            <section className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pharmacies..."
                className="h-11 w-full rounded-lg border px-3 text-sm outline-none"
              />

              <div className="flex gap-2 overflow-x-auto border-b">
                {statusOptions.map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`shrink-0 border-b-2 px-3 py-2 capitalize ${
                      statusFilter === status
                        ? "border-green-600 text-green-700"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    {status === "all" ? "All pharmacies" : status}
                  </button>
                ))}
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              {loading ? (
                <p className="py-10 text-center">Loading pharmacies...</p>
              ) : (
                <PharmacyTable
                  pharmacies={filteredPharmacies}
                  updatingPharmacyId={updatingPharmacyId}
                  onView={viewPharmacy}
                  onStatusChange={updatePharmacyStatus}
                />
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Pharmacy details modal */}
      {selectedPharmacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <section className="w-full max-w-lg rounded-xl bg-white p-6">

            <div className="flex justify-between">
              <h2 className="text-xl font-bold">
                {selectedPharmacy.name}
              </h2>

              <button onClick={() => setSelectedPharmacy(null)}>
                <X />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Email</p>
                <p>{selectedPharmacy.email || "Not provided"}</p>
              </div>

              <div>
                <p className="text-gray-500">Phone</p>
                <p>{selectedPharmacy.phone || "Not provided"}</p>
              </div>

              <div>
                <p className="text-gray-500">Address</p>
                <p>{selectedPharmacy.address || "Not provided"}</p>
              </div>

              <div>
                <p className="text-gray-500">License</p>
                <p>{selectedPharmacy.licenseNumber || "Not provided"}</p>
              </div>

              <div>
                <p className="text-gray-500">Status</p>
                <p className="capitalize">{selectedPharmacy.status}</p>
              </div>

              <div>
                <p className="text-gray-500">Registration date</p>
                <p>{formatDate(selectedPharmacy.createdAt)}</p>
              </div>
            </div>

          </section>
        </div>
      )}
    </div>
  );
};

export default PharmacyManagement;
