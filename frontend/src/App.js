import React, { useState, useEffect } from 'react';
import RfpCreator from './components/RfpCreator';
import RfpSender from './components/RfpSender';
import RfpComparer from './components/RfpComparer';
import VendorManager from './components/VendorManager';
import { getVendors } from './api/api';

function App() {
  const [currentRfpId, setCurrentRfpId] = useState(null);
  const [step, setStep] = useState(1); // 1: Create, 2: Send, 3: Compare
  const [vendors, setVendors] = useState([]);

  // Fetch vendors initially and on updates from VendorManager
  const fetchVendors = async () => {
    try {
      const vendorList = await getVendors();
      setVendors(vendorList);
    } catch (err) {
      console.error("Failed to load vendors for selector:", err);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleRfpCreated = (rfpId) => {
    setCurrentRfpId(rfpId);
    setStep(2);
  };

  const handleRfpSent = () => {
    setStep(3);
  };

  return (
    <div className="App" style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🤖 AI-Powered RFP Management System</h1>
      <p>Streamline your procurement workflow: Natural Language → Structured RFP → AI Comparison.</p>
      <hr />
      
      {/* 1. Create RFP */}
      <fieldset disabled={step > 1} style={{ border: step === 1 ? '2px solid green' : '1px solid #ccc', padding: '20px', margin: '20px 0' }}>
        <legend><h2>Step 1: Define Requirements</h2></legend>
        <RfpCreator onRfpCreated={handleRfpCreated} />
      </fieldset>
      
      {/* 2. Manage Vendors and Send RFP */}
      {currentRfpId && (
        <fieldset disabled={step > 2} style={{ border: step === 2 ? '2px solid green' : '1px solid #ccc', padding: '20px', margin: '20px 0' }}>
          <legend><h2>Step 2: Vendor Management & Send</h2></legend>
          <VendorManager onVendorUpdate={fetchVendors} /> 
          <RfpSender rfpId={currentRfpId} onRfpSent={handleRfpSent} currentVendors={vendors} />
        </fieldset>
      )}

      {/* 3. Compare Proposals */}
      {currentRfpId && step === 3 && (
        <fieldset style={{ border: '2px solid green', padding: '20px', margin: '20px 0' }}>
          <legend><h2>Step 3: AI Analysis & Decision</h2></legend>
          <RfpComparer rfpId={currentRfpId} />
        </fieldset>
      )}

      <div style={{ marginTop: '30px', borderTop: '1px dashed #ccc', paddingTop: '15px', background: '#f8f9fa', padding: '15px' }}>
        <p>Current Workflow Step: **{step}** of 3</p>
        <p>
            **To test the full workflow (Step 3):** After sending the RFP, you must manually go to your **IMAP inbox** and reply to the RFP email (using the vendor email you sent to) with a proposal (include mock pricing/specs in the body). The **Backend IMAP Listener** will pick up the reply, and the **AI service** will parse it.
        </p>
      </div>

    </div>
  );
}

export default App;