import React, { useState } from 'react';
import { createRFP } from '../api/api';

function RfpCreator({ onRfpCreated }) {
    const [description, setDescription] = useState('');
    const [structuredRfp, setStructuredRfp] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setStructuredRfp(null);

        try {
            const newRfp = await createRFP(description);
            setStructuredRfp(newRfp);
            onRfpCreated(newRfp.rfp_id); 
        } catch (err) {
            setError(`Failed to create RFP. ${err.message || 'Check backend console.'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', marginBottom: '20px' }}>
            <h2>📝 Create RFP (Natural Language Input)</h2>
            <form onSubmit={handleSubmit}>
                <textarea
                    rows="5"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="E.g., I need to procure 20 laptops with 16GB RAM and 15 monitors 27-inch. Budget is $50,000. Delivery within 30 days..."
                    style={{ width: '100%', marginBottom: '10px' }}
                    required
                />
                <button type="submit" disabled={loading} style={{ background: '#007bff', color: 'white' }}>
                    {loading ? 'Generating...' : 'Generate Structured RFP with AI'}
                </button>
            </form>

            {error && <p style={{ color: 'red', marginTop: '10px' }}>Error: {error}</p>}
            
            {structuredRfp && (
                <div style={{ marginTop: '15px', background: '#f0f0ff', padding: '10px', borderRadius: '5px' }}>
                    <h3>✅ Structured RFP Data</h3>
                    <p><strong>Title:</strong> {structuredRfp.title}</p>
                    <p><strong>Budget:</strong> ${structuredRfp.budget_total.toLocaleString()}</p>
                    <h4>Requirements:</h4>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '20px' }}>
                        {structuredRfp.structured_requirements.map((req, index) => (
                            <li key={index}>
                                **{req.quantity}** x {req.item}: {req.specs}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default RfpCreator;