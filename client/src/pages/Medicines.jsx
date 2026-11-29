
import { useEffect, useState } from "react";
import {
  getAllMedicines,
  updateMedicine,
  deleteMedicine,
} from "../services/medicineService";

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [editingMedicine, setEditingMedicine] = useState(null);
  const [editData, setEditData] = useState({});


  // LOAD MEDICINES
  const loadMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllMedicines();

      setMedicines(
        Array.isArray(data)
          ? data
          : data.medicines || data.data || []
      );
    } catch (err) {
      setError(err.message || "Unable to load medicines.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  // EXPIRY STATUS
  const getStatus = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const days = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (days < 0) return "expired";
    if (days <= 7) return "warning";

    return "safe";
  };

  // LOW STOCK CHECK
  const isLowStock = (medicine) => {
    return Number(medicine.quantity) <= 5;
  };

  // SEARCH AND FILTER
  const filteredMedicines = medicines.filter((medicine) => {
    const name = medicine.medicineName || "";
    const batch = medicine.batchNumber || "";

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      batch.toLowerCase().includes(search.toLowerCase());

    const status = getStatus(medicine.expiryDate);

    const matchesFilter =
      filter === "all" ||
      (filter === "expired" && status === "expired") ||
      (filter === "warning" && status === "warning") ||
      (filter === "safe" && status === "safe") ||
      (filter === "lowStock" && isLowStock(medicine));

    return matchesSearch && matchesFilter;
  });

  // EDIT MEDICINE
  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);

    setEditData({
      medicineName: medicine.medicineName || "",
      quantity: medicine.quantity ?? "",
      unit: medicine.unit || "",
      batchNumber: medicine.batchNumber || "",
      purchaseDate: medicine.purchaseDate
        ? new Date(medicine.purchaseDate).toISOString().slice(0, 10)
        : "",
      expiryDate: medicine.expiryDate
        ? new Date(medicine.expiryDate).toISOString().slice(0, 10)
        : "",
      price: medicine.price ?? "",
      storageLocation: medicine.storageLocation || "",
    });
  };

  // UPDATE MEDICINE
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editData.medicineName ||
      Number(editData.quantity) < 0 ||
      Number(editData.price) < 0
    ) {
      alert("Please enter valid medicine details.");
      return;
    }

    if (
      new Date(editData.expiryDate) <=
      new Date(editData.purchaseDate)
    ) {
      alert("Expiry date must be after purchase date.");
      return;
    }

    try {
      const id = editingMedicine._id || editingMedicine.id;

      await updateMedicine(id, {
        ...editData,
        quantity: Number(editData.quantity),
        price: Number(editData.price),
        purchaseDate: new Date(editData.purchaseDate),
        expiryDate: new Date(editData.expiryDate),
      });

      alert("Medicine updated successfully!");

      setEditingMedicine(null);
      await loadMedicines();
    } catch (err) {
      alert(err.message || "Unable to update medicine.");
    }
  };

  // RECORD MEDICINE USAGE
  const handleRecordUsage = async (medicine) => {
    const currentQuantity = Number(medicine.quantity);

    if (currentQuantity <= 0) {
      alert("This medicine is out of stock!");
      return;
    }

    const confirmed = window.confirm(
      `Record usage of 1 ${medicine.unit || "unit"} of ${medicine.medicineName}?`
    );

    if (!confirmed) return;

    try {
      const id = medicine._id || medicine.id;

      await updateMedicine(id, {
        quantity: currentQuantity - 1,
      });

      alert("Medicine usage recorded successfully!");
      await loadMedicines();
    } catch (err) {
      alert(err.message || "Unable to record medicine usage.");
    }
  };



  // DELETE MEDICINE
  const handleDelete = async (medicine) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${medicine.medicineName}?`
    );

    if (!confirmed) return;

    try {
      const id = medicine._id || medicine.id;

      await deleteMedicine(id);
      await loadMedicines();
    } catch (err) {
      alert(err.message || "Unable to delete medicine.");
    }
  };

  // SUMMARY COUNTS
  const expiredCount = medicines.filter(
    (m) => getStatus(m.expiryDate) === "expired"
  ).length;

  const warningCount = medicines.filter(
    (m) => getStatus(m.expiryDate) === "warning"
  ).length;

  const safeCount = medicines.filter(
    (m) => getStatus(m.expiryDate) === "safe"
  ).length;

  const lowStockCount = medicines.filter(
    (m) => isLowStock(m)
  ).length;

  // PAGE UI
  return (
    <div className="page-content">
      <div className="medicines-page">

        {/* PAGE HEADING */}
        <div className="medicines-heading">
          <div>
            <p className="eyebrow">HOUSEHOLD INVENTORY</p>

            <h1>Medicines & Disposal</h1>

            <p>
              Manage your medicines and prevent unnecessary wastage.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => (window.location.href = "/add-medicine")}
          >
            + Add medicine
          </button>
        </div>

        {/* MEDICINE SUMMARY */}
        <div className="medicine-summary">

          <div className="medicine-stat">
            <span>Total medicines</span>
            <h2>{medicines.length}</h2>
          </div>

          <div className="medicine-stat">
            <span>Expired medicines</span>
            <h2 className="expired-text">{expiredCount}</h2>
          </div>

          <div className="medicine-stat">
            <span>Expiring within 7 days</span>
            <h2 className="warning-text">{warningCount}</h2>
          </div>

          <div className="medicine-stat">
            <span>Safe medicines</span>
            <h2 className="safe-text">{safeCount}</h2>
          </div>

          <div className="medicine-stat">
            <span>Low stock medicines</span>

            <h2 style={{ color: "#C96B65" }}>
              {lowStockCount}
            </h2>

            <small style={{ color: "#777F7B" }}>
              5 or fewer units
            </small>
          </div>

        </div>

        {/* SEARCH AND FILTER */}
        <div className="medicine-controls">

          <input
            type="text"
            placeholder="Search medicine or batch number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All medicines</option>
            <option value="expired">Expired</option>
            <option value="warning">Expiring soon</option>
            <option value="safe">Safe medicines</option>
            <option value="lowStock">
              Low stock (5 or fewer)
            </option>
          </select>

          <button onClick={loadMedicines}>
            ↻ Refresh
          </button>

        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {/* MEDICINE TABLE */}
        {loading ? (
          <p className="medicine-loading">
            Loading medicines...
          </p>
        ) : filteredMedicines.length === 0 ? (
          <div className="medicine-empty">
            <h3>No medicines found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        ) : (
          <div className="medicine-table-container">

            <table className="medicine-table">

              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Quantity</th>
                  <th>Batch number</th>
                  <th>Expiry date</th>
                  <th>Storage</th>
                  <th>Status</th>
                  <th>Usage</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMedicines.map((medicine) => {
                  const status = getStatus(medicine.expiryDate);
                  const lowStock = isLowStock(medicine);

                  return (
                    <tr key={medicine._id || medicine.id}>

                      {/* MEDICINE NAME */}
                      <td>
                        <strong>{medicine.medicineName}</strong>
                        <small>₹{medicine.price}</small>
                      </td>

                      {/* QUANTITY AND LOW STOCK BADGE */}
                      <td>
                        {medicine.quantity} {medicine.unit}

                        {lowStock && (
                          <span
                            style={{
                              display: "inline-block",
                              marginLeft: "7px",
                              background: "#FCEBEA",
                              color: "#BD4944",
                              borderRadius: "20px",
                              padding: "4px 8px",
                              fontSize: "10px",
                              fontWeight: 700,
                              whiteSpace: "nowrap",
                            }}
                          >
                            Low Stock
                          </span>
                        )}
                      </td>

                      {/* BATCH NUMBER */}
                      <td>{medicine.batchNumber}</td>

                      {/* EXPIRY DATE */}
                      <td>
                        {new Date(
                          medicine.expiryDate
                        ).toLocaleDateString("en-IN")}
                      </td>

                      {/* STORAGE */}
                      <td>{medicine.storageLocation}</td>

                      {/* EXPIRY STATUS */}
                      <td>
                        <span className={`expiry-badge ${status}`}>
                          {status === "expired"
                            ? "Expired"
                            : status === "warning"
                            ? "Expiring soon"
                            : "Safe"}
                        </span>
                      </td>

                      {/* RECORD USAGE */}
                      <td>
                        <button
                          onClick={() => handleRecordUsage(medicine)}
                          disabled={Number(medicine.quantity) <= 0}
                          style={{
                            background:
                              Number(medicine.quantity) <= 0
                                ? "#E6E8E3"
                                : "#E8F5ED",
                            color:
                              Number(medicine.quantity) <= 0
                                ? "#777F7B"
                                : "#26734D",
                            border: "none",
                            padding: "7px 10px",
                            borderRadius: "7px",
                            fontSize: "11px",
                            fontWeight: 600,
                            cursor:
                              Number(medicine.quantity) <= 0
                                ? "not-allowed"
                                : "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          Record Usage −1
                        </button>
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <div className="medicine-actions">

                          <button
                            onClick={() => handleEdit(medicine)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-action"
                            onClick={() => handleDelete(medicine)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

        {/* RESPONSIBLE MEDICINE DISPOSAL */}
        <div className="disposal-card">
          <h3>♻ Responsible medicine disposal</h3>

          <p>
            Expired or unwanted medicines should not be casually
            discarded or flushed down the drain.
          </p>

          <ul>
            <li>
              Check with an authorised medicine take-back facility.
            </li>

            <li>
              Ask a pharmacist about safe disposal options.
            </li>

            <li>
              Follow your local municipal biomedical waste guidance.
            </li>

            <li>
              Keep expired medicines away from children and pets.
            </li>
          </ul>
        </div>

        {/* EDIT MEDICINE MODAL */}
        {editingMedicine && (
          <div className="edit-overlay">

            <div className="edit-modal">

              <h2>Edit Medicine</h2>

              <form onSubmit={handleUpdate}>

                {[
                  ["medicineName", "Medicine name"],
                  ["quantity", "Quantity"],
                  ["unit", "Unit"],
                  ["batchNumber", "Batch number"],
                  ["purchaseDate", "Purchase date"],
                  ["expiryDate", "Expiry date"],
                  ["price", "Price"],
                  ["storageLocation", "Storage location"],
                ].map(([name, label]) => (

                  <div className="form-group" key={name}>

                    <label>{label}</label>

                    <input
                      type={
                        name.includes("Date")
                          ? "date"
                          : name === "quantity" || name === "price"
                          ? "number"
                          : "text"
                      }
                      name={name}
                      value={editData[name]}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          [name]: e.target.value,
                        })
                      }
                      min={
                        name === "quantity" || name === "price"
                          ? "0"
                          : undefined
                      }
                      required
                    />

                  </div>
                ))}

                {/* MODAL BUTTONS */}
                <div className="form-actions">

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setEditingMedicine(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                  >
                    Save changes
                  </button>

                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Medicines;
