
import API_BASE_URL from "./api";

const API_URL = `${API_BASE_URL}/api/medicines`;

// Get the token saved after login
const getAuthHeaders = (includeJson = false) => {
  const authData = JSON.parse(
    localStorage.getItem("medishare_auth") || "null"
  );

  const token = authData?.token;

  if (!token) {
    throw new Error("Please sign in again.");
  }

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    Authorization: `Bearer ${token}`,
  };
};


// Get medicines grouped by expiry priority
export const getPriorityMedicines = async () => {
  const response = await fetch(`${API_URL}/priority`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Unable to load priority medicines.");
  }

  return await response.json();
};


// Get all medicines belonging to the logged-in user
export const getAllMedicines = async () => {
  const response = await fetch(API_URL, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Unable to load medicines.");
  }

  return await response.json();
};


// Add a new medicine
export const addMedicine = async (medicineData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(medicineData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to add medicine.");
  }

  return data;
};


// Update an existing medicine
export const updateMedicine = async (id, medicineData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(true),
    body: JSON.stringify(medicineData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update medicine.");
  }

  return data;
};


// Delete a medicine
export const deleteMedicine = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to delete medicine.");
  }

  return data;
};


// Refill medicine
export const refillMedicine = async (id, quantityAdded, amountPaid) => {
  const response = await fetch(`${API_URL}/${id}/refill`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      quantityAdded: Number(quantityAdded),
      amountPaid: Number(amountPaid),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to refill medicine.");
  }

  return data;
};
