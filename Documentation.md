# Project Documentation: Fraud Detection in Supply Chain Management using Hybrid Technology

## 1. Introduction
This document serves as the official project documentation for the B.Tech Final Year Project titled: **"Fraud Detection in Supply Chain Management using Hybrid Technology: Blockchain + AI + Federated Graph Neural Network (FGNN) + Explainable AI (XAI)"**. 

The supply chain ecosystem is a complex network of manufacturers, suppliers, distributors, and retailers. It is highly susceptible to financial fraud, misrouting, and malicious shell companies. Traditional rule-based fraud detection systems fail to identify sophisticated, multi-hop fraudulent networks. This project solves this problem by using a hybrid ecosystem that combines state-of-the-art AI techniques with the immutable trust of Blockchain technology.

---

## 2. System Architecture
The application is built on a modern full-stack web architecture, composed of four distinct modules interacting seamlessly.

### 2.1 Backend Server (FastAPI)
The backend acts as the central coordinator. 
*   **Technology**: Python 3.10+, FastAPI framework.
*   **Purpose**: Handles REST API requests from the frontend, coordinates with the AI predictive models, reads/writes to the local SQLite database, and acts as a bridge to verify interactions on the Blockchain.
*   **Endpoints**: `/api/transactions`, `/api/fraud-check/{tx_id}`, `/api/blockchain-verify/{tx_id}`.

### 2.2 Frontend Dashboard (Next.js & React)
The user interface is a premium "Glassmorphic" react dashboard intended to wow users with live interactivity and stunning visuals.
*   **Technology**: Next.js (TypeScript), Tailwind CSS, Framer Motion (for animations), Recharts (for data visualization), Lucide React (for icons).
*   **Purpose**: Displays live streaming transactions, interactive charts of Network Anomalies, XAI explanations for flagged nodes, and a tamper-proof Blockchain ledger receipt to the auditor securely logged into the system.

### 2.3 Artificial Intelligence Core (FGNN + XAI)
This module encapsulates the mathematical engine responsible for detecting anomalies in the network graph.
*   **Technology**: PyTorch, PyTorch Geometric, NetworkX.
*   **Graph Generation (`dataset_generator.py`)**: Generates an Erdos-Renyi graph matrix simulating complex supply chain interactions between hundreds of supplier and retailer nodes.
*   **GNN Classification (`gnn_model.py`)**: A multi-layer Graph Convolutional Network (GCN) that analyzes "neighboring" nodes up to 3 hops away, identifying shell networks passing funds back and forth.
*   **Federated Learning Simulation (`federated_learning.py`)**: Demonstrates the concept of `FedAvg` by independently training the GNN on localized dummy datasets and aggregating the global weights. This solves data privacy issues where competing companies don't want to share raw transaction data.
*   **Explainable AI (`xai_explainer.py`)**: Integrates PyTorch Geometric's `GNNExplainer` to identify the specific features (velocity, volume) and the exact subgraph edges responsible for a high fraud probability score.

### 2.4 Blockchain Audit Ledger (Hardhat Ecosystem)
A decentralized ledger used as a "Proof of Audit" to guarantee no records are altered after AI classification.
*   **Technology**: Ethereum Smart Contracts (Solidity v0.8.20), Hardhat Node.
*   **Smart Contract (`SupplyChainAudit.sol`)**: A simplistic smart contract mapping transaction IDs to a tamper-proof `dataHash` and recording the `timestamp` and `auditor signature`.
*   **Purpose**: If thousands of dollars are flagged as fraud by the AI, the Blockchain receipt ensures the decision is permanently recorded in a trustless environment for legal/financial auditing.

---

## 3. Key Interactive Features (Dashboard)

1.  **Live Auto-Spawning Network Feed**: The dashboard listens to an interval loop that artificially spawns a new transaction every 12 seconds, creating an authentic "Live Network" feel. High-risk transactions trigger toast alerts instantly.
2.  **Audited Verification Action**: When clicking "Execute Audit Proof" on any transaction, the system connects directly to the simulated Smart Contract network, generating a secure Hash footprint stamped strictly by the current user session (e.g., `Admin-TechLead01`).
3.  **Manual "Own Entry" Testing**: An interactive modal form allowing the presentation judges or professors to input their own dummy "Supplier Names" and "Amounts". Deeply integrated rule-engines will flag the custom entries locally and inject them into the live global network feed for real-time risk assessment via the mock GNN thresholds.
4.  **Live Global Search**: The streaming Live Feed supports instantaneous client-side text filtering allowing auditors to immediately isolate transactions related to specific suspicious suppliers.

---

## 4. Setup & Deployment Instructions

To successfully deploy the project for a local presentation, three distinct servers must be running synchronously:

### Step 1: Initialize the Local Blockchain Node
This simulates an active Ethereum Mainnet for free local testing.
```bash
cd "SupplyChainFraudDetection\blockchain"
npx hardhat node
```

### Step 2: Initialize the AI Backend Server
This exposes the core Python API endpoints.
*(Note: requires a Python installation with `venv` installed)*
```bash
cd "SupplyChainFraudDetection\backend"
.\venv\Scripts\Activate.ps1
# (or just use the venv explicitly)
.\venv\Scripts\uvicorn.exe main:app --reload --port 8000 --host 0.0.0.0
```

### Step 3: Initialize the Next.js Frontend Client
This runs the beautiful web interface on port 3000.
*(Note: requires Node.js v18+)*
```bash
cd "SupplyChainFraudDetection\frontend"
npm run dev -- -H 0.0.0.0
```

Go to **`http://localhost:3000`** in Google Chrome or Microsoft Edge to commence the live presentation.

---
**End of Document**
*Developed for B.Tech Final Year Submission (2026).*
