# 📁 Frontend README.md

## AI-Powered RFP Management System Frontend (React)

This is the single-user web interface for managing the RFP workflow. It provides the UI for natural language input, vendor selection, and the final AI-assisted proposal comparison dashboard.

### 1. Project Setup 🚀

#### a. Prerequisites
* **Node.js**: v18 or later
* The **Backend application** must be running on `http://localhost:5000`.

#### b. Install Steps
1.  Navigate to the `frontend/` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

#### c. How to Run Locally
1.  Ensure the **Backend** is running (`npm run dev` in the `backend/` directory).
2.  Start the React development server:
    ```bash
    npm start
    ```
3.  The application will open in your browser, typically at `http://localhost:3000`.

---

### 2. Tech Stack 🛠️

| Component | Technology | Role / Library |
| :--- | :--- | :--- |
| **Frontend Framework** | React (v18) | Single Page Application (SPA) structure. |
| **State Management** | React Hooks (`useState`, `useEffect`) | Local component state and lifecycle management. |
| **API Handling** | Axios | Promise-based HTTP client for fetching data from the Node/Express backend. |
| **Language** | JavaScript (ES6+) | All functional code. |

---

### 3. Workflow & Usage

The application follows a linear, three-step workflow, controlled by the `App.js` state:

1.  **Step 1: Define Requirements (`RfpCreator.js`)**
    * Input a natural language description (e.g., "I need 20 laptops...").
    * Click "Generate Structured RFP with AI". The backend calls the LLM, and the structured JSON output is displayed in the component.

2.  **Step 2: Vendor Management & Send (`VendorManager.js`, `RfpSender.js`)**
    * Use the **Vendor Manager** to add vendors (updates the PostgreSQL database).
    * Select registered vendors using checkboxes.
    * Click "Send RFP via Email" to trigger the backend's `emailSender.js`.

3.  **Step 3: AI Analysis & Decision (`RfpComparer.js`)**
    * **Crucial Test Step:** The user must manually reply to the sent RFP email from a vendor address (e.g., `tech@example.com`).
    * The backend's IMAP listener processes the reply, the AI parses it, and saves the structured proposal.
    * The frontend polls the `/compare` endpoint, which triggers the final AI recommendation logic, displaying the comparison table, compliance scores, and the final decision summary.

---

### 4. Decisions & Assumptions 💡

#### a. UX Decisions
1.  **Sequential Flow:** The application uses React state (`step`) to enforce a linear, step-by-step process using disabled `<fieldset>` elements, guiding the single user through the procurement lifecycle.
2.  **Visual Hierarchy:** The Comparison Dashboard uses a clear table format and a highlighted **AI Recommendation Card** to prioritize the final decision-making process for the procurement manager.
3.  **Vendor Management:** Vendor CRUD functionality is simplified via the `VendorManager` component, fulfilling the assignment's requirement for basic vendor master data.

#### b. Assumptions
* **Backend Availability:** Assumes the Node.js API is running on `http://localhost:5000` as configured in `api/api.js`.
* **Data Integrity:** Assumes the data received from the backend (especially the structured requirements and proposals) is valid JSON, thanks to the backend's strict LLM JSON-mode prompting.
* **Polling for Replies:** The `RfpComparer` component includes a basic polling mechanism to check for newly processed proposals, simulating a near real-time update in a single-user demo environment.

---

### 5. AI Tools Usage (Self-Assessment) 🧠

* **GitHub Copilot/ChatGPT:** Used primarily for writing boilerplate React components (`useState`, `useEffect` hooks) and structuring the API service layer (`api/api.js`) efficiently. The core logic of the three workflow components was guided by the final architectural plan.