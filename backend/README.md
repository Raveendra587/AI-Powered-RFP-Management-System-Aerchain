# 📁 Backend README.md

## AI-Powered RFP Management System Backend

This project implements the core logic for the AI-Powered RFP Management System, handling data persistence, email integration (send/receive), and complex AI-driven data structuring and comparison.

### 1. Project Setup 🚀

#### a. Prerequisites
* **Node.js**: v18 or later
* **PostgreSQL**: v12 or later
* **OpenAI API Key**: Required for AI services (replace mocks in `aiService.js`).
* **SMTP/IMAP Account**: A dedicated email account (e.g., using Gmail or SendGrid/Mailgun) for sending RFPs and receiving vendor replies.

#### b. Install Steps
1.  Navigate to the `backend/` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

#### c. Database Setup & Seeding
1.  Ensure your PostgreSQL server is running.
2.  Create the database specified in `.env.example` (e.g., `rfp_manager`).
3.  Run the schema migrations found in `src/db/migrations.sql` to set up the tables and `rfp_status` enum.
4.  The application automatically runs the `seedVendors` function in `src/db/db.js` on startup to populate initial vendor data.

#### d. How to Configure Email Sending/Receiving
1.  **Copy the example environment file:**
    ```bash
    cp .env.example .env
    ```
2.  **Fill out the `.env` file:**
    * **SMTP Config:** Use credentials for an external service (like SendGrid API key and SMTP port) or a service like Gmail (requires enabling less secure apps or using an App Password).
    * **IMAP Config:** Use credentials for the **dedicated inbox** where vendor replies will land. This is the email address defined in `IMAP_USER` and `SENDER_EMAIL`.
    * **Crucial Note:** When a vendor replies, they must reply to the email sent by `SENDER_EMAIL` for the IMAP listener to process it.

#### e. How to Run Everything Locally
1.  Start the backend server in development mode (includes auto-restart with `nodemon`):
    ```bash
    npm run dev
    ```
2.  The server will start on port 5000 (or as configured) and immediately initiate the **IMAP Listener** background task.

---

### 2. Tech Stack 🛠️

| Component | Technology | Role / Library |
| :--- | :--- | :--- |
| **Backend** | Node.js (v18+) & Express | Routing, business logic. |
| **Database** | PostgreSQL | `pg` library for persistent storage of RFPs, Vendors, and Proposals. |
| **AI Provider** | OpenAI (GPT-4) | `openai` SDK for NLP tasks (structuring, parsing, comparison). |
| **Email Solution** | Send: Nodemailer / Receive: IMAP | `nodemailer` for SMTP sending, `imap` and `mailparser` for inbound polling and extraction. |
| **Language** | JavaScript (ES6+) | Used throughout the backend for simplicity. |

---

### 3. API Documentation 🌐

Base URL: `http://localhost:5000/api`

| Method | Path | Description | Request Body | Example Success Response |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/rfps` | Creates a structured RFP from natural language input using AI. | `{ "description": "I need..." }` | `{ rfp_id: "uuid...", title: "...", structured_requirements: [...] }` |
| **POST** | `/rfps/:rfpId/send` | Sends the structured RFP via email to selected vendors. | `{ "vendorIds": ["uuid1", "uuid2"] }` | `{ message: "RFP sent to 2 vendors." }` |
| **GET** | `/rfps/:rfpId/compare` | Retrieves proposals, triggers AI comparison/scoring, and provides a final recommendation. | N/A | `{ rfp: {}, proposals: [ {vendor_name: "A", compliance_score: 95, ...} ], recommendation: "..." }` |
| **POST** | `/vendors` | Adds a new vendor to the master data. | `{ name: "Vendor Inc", email: "test@v.com", contactName: "John" }` | `{ vendor_id: "uuid...", name: "..." }` |
| **GET** | `/vendors` | Lists all registered vendors. | N/A | `[ { vendor_id: "uuid...", name: "..." }, ... ]` |

---

### 4. Decisions & Assumptions 💡

#### a. Key Design Decisions
1.  **AI Orchestration:** All core workflow steps (Creation, Parsing, Comparison) rely on dedicated AI functions in `aiService.js`, decoupling the LLM calls from the Express routes.
2.  **Data Modeling (PostgreSQL JSONB):** Critical requirements and proposals are stored in `JSONB` fields (`structured_requirements`, `structured_response`). This provides schema flexibility for unstructured procurement details while maintaining data integrity for fixed fields (Budget, Delivery Days).
3.  **Email Linking:** A hidden, unique `RFP_REF_ID` is embedded in the outgoing email body. The inbound IMAP listener relies on this ID to link vendor replies back to the correct RFP and trigger AI parsing.
4.  **Backend Scoring:** AI scoring and recommendation are calculated on demand via the `/compare` endpoint, ensuring the recommendation uses the latest proposal data.

#### b. Assumptions
* **IMAP Access:** Assumes the user has configured an IMAP-enabled email account (e.g., using a Gmail App Password) for the receiver and that the server has network access to the IMAP port.
* **Vendor Reply Format:** Assumes vendors reply to the email, preserving the original email body containing the hidden `RFP_REF_ID` marker.
* **Attachment Simplification:** The current AI integration focuses on parsing the email body text. Parsing proprietary attachments (complex PDF layouts, Word documents) is assumed to be handled by a pre-processing step (e.g., OCR or specialized libraries) to extract text before passing it to the LLM.

---

### 5. AI Tools Usage (Self-Assessment) 🧠

| Tool Used | What it Helped With | Notable Prompts / Approaches |
| :--- | :--- | :--- |
| **OpenAI (GPT-4)** | Core AI logic (structured data transformation). | **Strict JSON Schema:** Using detailed system prompts that required the output to conform to a specific JSON schema (e.g., for RFP line items, price extraction) to ensure reliable database insertion. |
| **GitHub Copilot/ChatGPT** | Boilerplate, Email setup, Database queries. | Generating initial `package.json`, setting up the `nodemailer` and complex `imap` configuration, and drafting robust SQL query structures. |
| **Learning/Change** | Initially, I might have used regex for extracting data from vendor replies. Instead, the final design leverages the LLM's superior ability to handle **unstructured/messy text** (Requirement 3b), treating the LLM as a highly intelligent **structured data extractor**. |