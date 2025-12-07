const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { query, seedVendors } = require('./db/db');
const { createStructuredRFP, generateComparison } = require('./services/aiService');
const { sendRFP } = require('./services/emailSender');
const { startEmailListener } = require('./services/emailReceiver');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());
seedVendors(); 
startEmailListener(); 

app.post('/api/vendors', async (req, res) => {
    try {
        const { name, email, contactName } = req.body;
        const result = await query(
            'INSERT INTO vendors (name, contact_email, contact_name) VALUES ($1, $2, $3) RETURNING *',
            [name, email, contactName]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') { // PostgreSQL duplicate key error
            return res.status(409).send({ message: 'Vendor email already exists.' });
        }
        console.error('Error adding vendor:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.get('/api/vendors', async (req, res) => {
    try {
        const result = await query('SELECT vendor_id, name, contact_email FROM vendors');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching vendors:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});

app.post('/api/rfps', async (req, res) => {
    try {
        const { description } = req.body;
        if (!description) return res.status(400).send({ message: 'RFP description is required.' });

       
        const structuredData = await createStructuredRFP(description);

        const { title, budget_total, delivery_days, payment_terms, warranty_min, requirements } = structuredData;

       
        const result = await query(
            'INSERT INTO rfps (title, description, structured_requirements, budget_total, delivery_days, payment_terms, warranty_min, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
            [title, description, requirements, budget_total, delivery_days, payment_terms, warranty_min, 'DRAFT']
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating RFP:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.get('/api/rfps', async (req, res) => {
    try {
        const result = await query('SELECT * FROM rfps ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.get('/api/rfps/:rfpId', async (req, res) => {
    try {
        const { rfpId } = req.params;
        const result = await query('SELECT * FROM rfps WHERE rfp_id = $1', [rfpId]);
        if (result.rows.length === 0) return res.status(404).send({ message: 'RFP not found.' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.post('/api/rfps/:rfpId/send', async (req, res) => {
    try {
        const { rfpId } = req.params;
        const { vendorIds } = req.body; 

      
        const rfpRes = await query('SELECT * FROM rfps WHERE rfp_id = $1', [rfpId]);
        if (rfpRes.rows.length === 0) return res.status(404).send({ message: 'RFP not found.' });
        const rfp = rfpRes.rows[0];

        
        const vendorRes = await query('SELECT * FROM vendors WHERE vendor_id = ANY($1)', [vendorIds]);

       
        for (const vendor of vendorRes.rows) {
            await sendRFP(vendor.contact_email, rfp);
            
            await query('INSERT INTO rfp_vendors (rfp_id, vendor_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [rfpId, vendor.vendor_id]);
        }
        
       
        await query("UPDATE rfps SET status = 'SENT' WHERE rfp_id = $1", [rfpId]);

        res.status(200).send({ message: `RFP sent to ${vendorRes.rows.length} vendors. Status updated.` });
    } catch (error) {
        console.error('Error sending RFP:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.get('/api/rfps/:rfpId/compare', async (req, res) => {
    try {
        const { rfpId } = req.params;

        
        const rfpRes = await query('SELECT * FROM rfps WHERE rfp_id = $1', [rfpId]);
        if (rfpRes.rows.length === 0) return res.status(404).send({ message: 'RFP not found.' });
        const rfp = rfpRes.rows[0];

        
        const proposalsRes = await query(
            `SELECT 
                p.*, 
                v.name as vendor_name 
            FROM proposals p 
            JOIN vendors v ON p.vendor_id = v.vendor_id 
            WHERE p.rfp_id = $1
            ORDER BY p.total_price_quote ASC`, [rfpId]
        );

        if (proposalsRes.rows.length === 0) return res.status(200).json({ rfp, proposals: [], recommendation: 'No proposals received yet.' });

       
        const comparisonResult = await generateComparison(rfp, proposalsRes.rows);
        
       
        const finalProposals = proposalsRes.rows.map(p => {
            const scoreData = comparisonResult.proposal_scores.find(s => s.vendor_id === p.vendor_id);
            return { 
                ...p, 
                compliance_score: scoreData ? scoreData.compliance_score : p.compliance_score, // Use DB value if AI didn't return
                ai_summary: scoreData ? scoreData.summary : p.ai_summary 
            };
        });

        res.status(200).json({
            rfp,
            proposals: finalProposals,
            recommendation: comparisonResult.recommendation_reason,
        });

    } catch (error) {
        console.error('Error fetching comparison:', error);
        res.status(500).send({ message: 'Internal Server Error' });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});