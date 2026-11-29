
import API_BASE_URL from "./api";

const API_URL = `${API_BASE_URL}/api/family`;

// Get authentication token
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
        Authorization: `Bearer ${token}`
    };
};

// Get all family members
export const getFamilyMembers = async () => {
    const response = await fetch(API_URL, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error("Unable to load family members.");
    }

    return await response.json();
};

// Add a family member
export const addFamilyMember = async (memberData) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(memberData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to add family member.");
    }

    return data;
};

// Update a family member
export const updateFamilyMember = async (id, memberData) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify(memberData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to update family member.");
    }

    return data;
};

// Delete a family member
export const deleteFamilyMember = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete family member.");
    }

    return data;
};