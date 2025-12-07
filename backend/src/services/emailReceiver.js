const Imap = require('imap');
const { simpleParser } = require('mailparser');
const { query } = require('../db/db');
const { parseVendorResponse } = require('./aiService');
require('dotenv').config();

const IMAP_CONFIG = {
    user: process.env.IMAP_USER,
    password: process.env.IMAP_PASS,
    host: process.env.IMAP_HOST,
    port: parseInt(process.env.IMAP_PORT || '993'),
    tls: true,
    tlsOptions: { rejectUnauthorized: false }
};

let imapInstance = null;

exports.startEmailListener = () => {
    if (imapInstance) return;

    const imap = new Imap(IMAP_CONFIG);
    imapInstance = imap;

    imap.once('ready', () => {
        console.log('IMAP Listener Ready. Monitoring inbox...');
        openInbox(imap);
    });

    imap.once('error', (err) => {
        console.error('IMAP Error:', err);
    });

    imap.once('end', () => {
        console.log('IMAP Connection ended. Reconnecting in 30s...');
        imapInstance = null;
        setTimeout(exports.startEmailListener, 30000); 
    });

    imap.connect();
};

function openInbox(imap) {
    imap.openBox('INBOX', false, (err, box) => {
        if (err) return console.error("Error opening inbox:", err);
        
        const poll = () => {
            imap.search(['UNSEEN'], (err, results) => { 
                if (err) return console.error('IMAP Search error:', err);
                if (!results || results.length === 0) {
                    return;
                }

                console.log(`Found ${results.length} new email(s) to process.`);

                const f = imap.fetch(results, { bodies: '', struct: true });

                f.on('message', (msg, seqno) => {
                    msg.on('body', (stream) => {
                        simpleParser(stream, async (err, mail) => {
                            if (err) return console.error('Mail Parser error:', err);
                            const mailBody = mail.text || '';
                            const vendorEmail = mail.from?.value[0]?.address;

                            if (vendorEmail) {
                                await handleNewProposal(vendorEmail, mailBody, seqno, imap);
                            }
                        });
                    });
                });

                f.once('end', () => {
                    console.log('Done processing batch.');
                });
            });
        };
        setInterval(poll, 30000); 
        poll();
    });
}

async function handleNewProposal(vendorEmail, mailBody, seqno, imap) {
    const rfpIdMatch = mailBody.match(/RFP_REF_ID:([a-fA-F0-9-]+)/);
    const rfp_id = rfpIdMatch ? rfpIdMatch[1] : null;

    if (!rfp_id) {
        console.log('Email ignored: Could not find RFP_REF_ID.');
        return;
    }

    try {
        const vendorRes = await query('SELECT vendor_id, name FROM vendors WHERE contact_email = $1', [vendorEmail]);
        const rfpRes = await query('SELECT structured_requirements FROM rfps WHERE rfp_id = $1', [rfp_id]);

        if (vendorRes.rows.length === 0 || rfpRes.rows.length === 0) {
            console.log(`Email ignored: Vendor (${vendorEmail}) or RFP (${rfp_id}) not found.`);
            return;
        }

        const vendor_id = vendorRes.rows[0].vendor_id;
        const rfp_requirements = rfpRes.rows[0].structured_requirements;

        
        const structuredProposal = await parseVendorResponse(mailBody, rfp_requirements);

        
        const insertQuery = `
            INSERT INTO proposals (rfp_id, vendor_id, raw_response_text, structured_response, total_price_quote, proposed_delivery_days, compliance_score, ai_summary)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (rfp_id, vendor_id) DO UPDATE SET 
            raw_response_text = EXCLUDED.raw_response_text, structured_response = EXCLUDED.structured_response, total_price_quote = EXCLUDED.total_price_quote, proposed_delivery_days = EXCLUDED.proposed_delivery_days
        `;
        await query(insertQuery, [
            rfp_id,
            vendor_id,
            mailBody,
            structuredProposal, 
            structuredProposal.total_price_quote,
            structuredProposal.proposed_delivery_days,
            structuredProposal.compliance_score, 
            structuredProposal.ai_summary,      
        ]);

        console.log(`✅ Proposal saved for RFP ${rfp_id.substring(0, 8)} from Vendor ${vendorRes.rows[0].name}`);
        
        // 4. Mark as read
        imap.addFlags(seqno, ['\\Seen'], (err) => { 
            if (err) console.error('Failed to mark message as read:', err);
        });

    } catch (error) {
        console.error('Error processing new proposal:', error.message);
    }
}