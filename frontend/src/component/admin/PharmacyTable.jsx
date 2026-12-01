
import { Check, Eye, X } from "lucide-react";

const statusStyles = {
  approved: "bg-[#E5F6F0] text-[#117F5E]",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
};

const PharmacyTable = ({
  pharmacies,
  updatingPharmacyId,
  onView,
  onStatusChange,
}) => {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "Not provided";

  const renderStatus = (status) => (
    <span
      className={`rounded-full px-2.5 py-1 text-xs capitalize ${
        statusStyles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );

  const renderActions = (pharmacy) => {
    const isUpdating = updatingPharmacyId === pharmacy._id;

    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onView(pharmacy._id)}
          className="flex items-center gap-1 text-sm text-blue-600"
        >
          <Eye size={16} />
          View
        </button>

        {pharmacy.status === "pending" && (
          <>
            <button
              disabled={isUpdating}
              onClick={() => {
                if (window.confirm(`Accept ${pharmacy.name}?`)) {
                  onStatusChange(pharmacy, "approve");
                }
              }}
              className="flex items-center gap-1 text-sm text-green-700 disabled:opacity-50"
            >
              <Check size={15} />
              Accept
            </button>

            <button
              disabled={isUpdating}
              onClick={() => {
                if (window.confirm(`Reject ${pharmacy.name}?`)) {
                  onStatusChange(pharmacy, "reject");
                }
              }}
              className="flex items-center gap-1 text-sm text-red-600 disabled:opacity-50"
            >
              <X size={15} />
              Reject
            </button>
          </>
        )}

        {isUpdating && (
          <span className="text-xs text-gray-500">Updating...</span>
        )}
      </div>
    );
  };

  if (pharmacies.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-500">
        No pharmacies found.
      </p>
    );
  }

  return (
    <>
      {/* Mobile view */}
      <div className="space-y-3 lg:hidden">
        {pharmacies.map((pharmacy) => (
          <article
            key={pharmacy._id}
            className="rounded-lg border p-4"
          >
            <div className="flex justify-between gap-3">
              <h2 className="font-semibold">
                {pharmacy.name || "Unnamed pharmacy"}
              </h2>

              {renderStatus(pharmacy.status)}
            </div>

            <div className="mt-3 space-y-2 text-sm text-gray-600">
              <p>Email: {pharmacy.email || "Not provided"}</p>
              <p>Phone: {pharmacy.phone || "Not provided"}</p>
              <p>Address: {pharmacy.address || "Not provided"}</p>
              <p>License: {pharmacy.licenseNumber || "Not provided"}</p>
              <p>Registered: {formatDate(pharmacy.createdAt)}</p>
            </div>

            <div className="mt-3 border-t pt-3">
              {renderActions(pharmacy)}
            </div>
          </article>
        ))}
      </div>

      {/* Desktop view */}
      <div className="hidden overflow-x-auto rounded-lg border lg:block">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="p-4">Pharmacy</th>
              <th className="p-4">Contact</th>
              <th className="p-4">License</th>
              <th className="p-4">Registration date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {pharmacies.map((pharmacy) => (
              <tr key={pharmacy._id} className="border-t">
                <td className="p-4 font-semibold">
                  {pharmacy.name || "Unnamed pharmacy"}
                </td>

                <td className="p-4">
                  <p>{pharmacy.email || "Not provided"}</p>
                  <p className="text-xs text-gray-500">
                    {pharmacy.phone || "Not provided"}
                  </p>
                </td>

                <td className="p-4">
                  {pharmacy.licenseNumber || "Not provided"}
                </td>

                <td className="p-4 whitespace-nowrap">
                  {formatDate(pharmacy.createdAt)}
                </td>

                <td className="p-4">
                  {renderStatus(pharmacy.status)}
                </td>

                <td className="p-4">
                  {renderActions(pharmacy)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default PharmacyTable;
