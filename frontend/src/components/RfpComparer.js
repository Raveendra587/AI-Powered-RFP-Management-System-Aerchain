import React, { useState, useEffect } from 'react';
import { getRFPComparison } from '../api/api';

function RfpComparer({ rfpId }) {
    const [comparison, setComparison] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pollingCount, setPollingCount] = useState(0);

    const fetchComparison = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getRFPComparison(rfpId);
            setComparison(data);
            if (data.proposals.length === 0) {
                // If no proposals, keep polling
                setTimeout(() => setPollingCount(c => c + 1), 5000); 
            } else {
                setLoading(false);
            }
        } catch (err) {
            setError('Failed to load comparison data. Ensure proposals have been processed.');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!rfpId) return;
        fetchComparison();
    }, [rfpId, pollingCount]); // Re-fetch on polling count change

    if (loading && comparison && comparison.proposals.length === 0) return <p>Polling for vendor responses... (Try sending a test email to your IMAP inbox). Count: {pollingCount}</p>;
    if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;
    if (!comparison || !comparison.rfp) return <p>Awaiting RFP data.</p>;

    const { rfp, proposals, recommendation } = comparison;

    return (
        <div style={{ padding: '20px', border: '2px solid #007bff', marginTop: '30px' }}>
            <h2>🏆 Proposal Comparison Dashboard</h2>
            <h3>RFP: {rfp.title}</h3>
            
            {proposals.length === 0 ? (
                <p style={{ fontWeight: 'bold' }}>Waiting for vendor replies. Send a reply email to your monitored IMAP inbox to test the parsing!</p>
            ) : (
                <>
                    {/* AI RECOMMENDATION CARD */}
                    <div style={{ background: '#d4edda', color: '#155724', padding: '15px', borderRadius: '5px', marginBottom: '20px' }}>
                        <h4>🤖 AI Recommendation:</h4>
                        <p>
                            **{recommendation}**
                        </p>
                    </div>

                    {/* COMPARISON TABLE */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
                        <thead>
                            <tr style={{ background: '#007bff', color: 'white' }}>
                                <th style={{ padding: '10px', border: '1px solid #ddd' }}>Metric</th>
                                {proposals.map(p => (
                                    <th key={p.proposal_id} style={{ padding: '10px', border: '1px solid #ddd' }}>
                                        {p.vendor_name}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold' }}>Total Quote Price</td>
                                {proposals.map(p => (
                                    <td key={p.proposal_id} style={{ padding: '10px', border: '1px solid #ddd', color: p.total_price_quote > rfp.budget_total ? 'red' : 'green' }}>
                                        ${p.total_price_quote?.toLocaleString() || 'N/A'}
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold' }}>Proposed Delivery (Days)</td>
                                {proposals.map(p => (
                                    <td key={p.proposal_id} style={{ padding: '10px', border: '1px solid #ddd', color: p.proposed_delivery_days > rfp.delivery_days ? 'red' : 'inherit' }}>
                                        {p.proposed_delivery_days || 'N/A'} days
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold' }}>AI Compliance Score (0-100)</td>
                                {proposals.map(p => (
                                    <td key={p.proposal_id} style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold', color: p.compliance_score > 90 ? 'green' : 'orange' }}>
                                        {p.compliance_score || 'N/A'}%
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <td style={{ padding: '10px', border: '1px solid #ddd', fontWeight: 'bold' }}>AI Summary / Justification</td>
                                {proposals.map(p => (
                                    <td key={p.proposal_id} style={{ padding: '10px', border: '1px solid #ddd' }}>
                                        *"{p.ai_summary || 'No summary available'}"*
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
}

export default RfpComparer;