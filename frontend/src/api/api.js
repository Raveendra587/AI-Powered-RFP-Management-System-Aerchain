import axios from 'axios';

const API_URL = 'http://localhost:5000/api'; 

// --- RFP Endpoints ---

export const createRFP = async (description) => {
    const response = await axios.post(`${API_URL}/rfps`, { description });
    return response.data;
};

export const getRFPDetails = async (rfpId) => {
    const response = await axios.get(`${API_URL}/rfps/${rfpId}`);
    return response.data;
};

export const sendRFPToVendors = async (rfpId, vendorIds) => {
    const response = await axios.post(`${API_URL}/rfps/${rfpId}/send`, { vendorIds });
    return response.data;
};

export const getRFPComparison = async (rfpId) => {
    const response = await axios.get(`${API_URL}/rfps/${rfpId}/compare`);
    return response.data;
};

// --- Vendor Endpoints ---

export const getVendors = async () => {
    const response = await axios.get(`${API_URL}/vendors`);
    return response.data;
};

export const addVendor = async (vendorData) => {
    const response = await axios.post(`${API_URL}/vendors`, {
        name: vendorData.name,
        email: vendorData.email,
        contactName: vendorData.contactName,
    });
    return response.data;
};