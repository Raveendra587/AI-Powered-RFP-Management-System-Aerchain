import React, { useState, useEffect } from 'react';
import { getVendors, addVendor } from '../api/api';

function VendorManager({ onVendorUpdate }) {
    const [vendors, setVendors] = useState([]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [contactName, setContactName] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const fetchVendors = async () => {
        try {
            const vendorList = await getVendors();
            setVendors(vendorList);
            if (onVendorUpdate) onVendorUpdate(vendorList);
        } catch (err) {
            console.error("Error loading vendors:", err);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            await addVendor({ name, email, contactName });
            setMessage(`Vendor ${name} added successfully!`);
            setName('');
            setEmail('');
            setContactName('');
            fetchVendors(); 
        } catch (err) {
            setMessage(`Failed to add vendor: ${err.response?.data?.message || 'Check console.'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '15px', border: '1px solid #007bff', background: '#eaf3ff', marginBottom: '20px' }}>
            <h4>Vendor Master Data Management</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Contact Email" required />
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Contact Person" />
                <button type="submit" disabled={loading}>
                    {loading ? 'Adding...' : 'Add Vendor'}
                </button>
            </form>
            {message && <p style={{ color: message.includes('success') ? 'green' : 'red' }}>{message}</p>}
            
            <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', background: 'white' }}>
                <h5>Registered Vendors ({vendors.length}):</h5>
                {vendors.map(v => (
                    <p key={v.vendor_id} style={{ margin: '3px 0', fontSize: '0.9em' }}>
                        **{v.name}** ({v.contact_email})
                    </p>
                ))}
            </div>
        </div>
    );
}

export default VendorManager;