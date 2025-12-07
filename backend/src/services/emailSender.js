const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, 
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

exports.sendRFP = async (toEmail, rfp) => {
    const rfpId = rfp.rfp_id;
    const subject = `RFP - ${rfp.title} - Ref: ${rfpId.substring(0, 8)}`;
    const requirementsTable = rfp.structured_requirements.map(req => `
        <tr>
            <td style="border: 1px solid #ccc; padding: 8px;">${req.item}</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${req.quantity}</td>
            <td style="border: 1px solid #ccc; padding: 8px;">${req.specs}</td>
        </tr>
    `).join('');

    const htmlBody = `
        <h2>Request for Proposal: ${rfp.title}</h2>
        <p>Please review the requirements below and submit your proposal via reply email to: <strong>${process.env.IMAP_USER}</strong></p>
        
        <h3>Required Items:</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr style="background-color: #f2f2f2;">
                    <th style="border: 1px solid #ccc; padding: 8px;">Item</th>
                    <th style="border: 1px solid #ccc; padding: 8px;">Quantity</th>
                    <th style="border: 1px solid #ccc; padding: 8px;">Specifications</th>
                </tr>
            </thead>
            <tbody>
                ${requirementsTable}
            </tbody>
        </table>

        <p><strong>Required Budget (Max):</strong> $${rfp.budget_total.toLocaleString()}</p>
        <p><strong>Required Delivery:</strong> ${rfp.delivery_days} days</p>
        <p><strong>Required Payment Terms:</strong> ${rfp.payment_terms}</p>
        
        <div style="display:none;">RFP_REF_ID:${rfpId}</div>
    `;

    await transporter.sendMail({
        from: process.env.SENDER_EMAIL,
        to: toEmail,
        subject: subject,
        html: htmlBody,
    });
    console.log(`RFP email sent to ${toEmail}`);
};