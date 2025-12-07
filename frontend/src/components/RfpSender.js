import React, { useState, useEffect } from 'react';
import { getVendors, sendRFPToVendors } from '../api/api';

function RfpSender({ rfpId, onRfpSent, currentVendors }) {
    const [selectedVendorIds, setSelectedVendorIds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleCheckboxChange = (vendorId) => {
        setSelectedVendorIds(prevIds => 
            prevIds.includes(vendorId)
                ? prevIds.filter(id => id !== vendorId)
                : [...prevIds, vendorId]
        );
    };

    const handleSendRfp = async () => {
        if (selectedVendorIds.length === 0) {
            setMessage('Please select at least one vendor.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            await sendRFPToVendors(rfpId, selectedVendorIds);
            setMessage(`RFP successfully sent to ${selectedVendorIds.length} vendor(s)!`);
            onRfpSent();
        } catch (err) {
            setMessage(`Failed to send RFP: ${err.message || 'Check backend console/SMTP config.'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', marginBottom: '20px' }}>
            <h2>📧 Select Vendors and Send RFP</h2>
            <p>RFP ID: **{rfpId.substring(0, 8)}...**</p>
            
            {currentVendors.length === 0 ? <p style={{ color: 'orange' }}>No vendors found. Please add vendors above!</p> : (
                <div style={{ maxHeight: '200px', overflowY: 'scroll', border: '1px solid #eee', padding: '10px', background: 'white' }}>
                    {currentVendors.map(vendor => (
                        <div key={vendor.vendor_id} style={{ marginBottom: '5px' }}>
                            <input
                                type="checkbox"
                                id={vendor.vendor_id}
                                checked={selectedVendorIds.includes(vendor.vendor_id)}
                                onChange={() => handleCheckboxChange(vendor.vendor_id)}
                            />
                            <label htmlFor={vendor.vendor_id}>
                                **{vendor.name}** ({vendor.contact_email})
                            </label>
                        </div>
                    ))}
                </div>
            )}

            <button 
                onClick={handleSendRfp} 
                disabled={loading || selectedVendorIds.length === 0 || !rfpId}
                style={{ marginTop: '15px', background: '#28a745', color: 'white' }}
            >
                {loading ? 'Sending...' : 'Send RFP via Email'}
            </button>
            {message && <p style={{ marginTop: '10px', color: message.includes('successfully') ? 'green' : 'red' }}>{message}</p>}
        </div>
    );
}

export default RfpSender;