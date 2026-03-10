# Fraud Detection in Supply Chain Management using Hybrid Technology

## B.Tech Final Year Project

This project implements a state-of-the-art hybrid architecture integrating **Blockchain**, **Artificial Intelligence (AI)**, **Federated Graph Neural Networks (FGNN)**, and **Explainable AI (XAI)** to detect and prevent fraud within Supply Chain ecosystems.

## 🚀 Architecture Overview

1. **AI Module (Federated Graph Neural Network):** 
   - Uses PyTorch Geometric to classify nodes (transactions/suppliers) in the supply chain graph.
   - Detects multi-hop fraud patterns using GCN/GraphSAGE.
   - Implements a simulated Federated Learning loop (`fed_avg`) to train across multiple client nodes without sharing raw data.
2. **Explainable AI (XAI):**
   - Utilizes `GNNExplainer` to interpret the GNN model's predictions.
   - Extracts exact subgraphs and features (e.g., node volume, geographic anomalies) contributing to a high risk score.
3. **Blockchain Audit Layer:**
   - Deploys `SupplyChainAudit.sol` via Hardhat to a local Ethereum testnet.
   - Records tamper-proof hashes of high-risk transactions and global model updates.
4. **Backend (FastAPI):**
   - High-performance REST APIs to bridge the PyTorch models, SQLite database, and the Blockchain network.
5. **Frontend Dashboard (Next.js):**
   - Premium, glassmorphic UI built with Tailwind CSS, Framer Motion, and Recharts.
   - Provides real-time transaction monitoring, interactive fraud risk alerts, and a direct view into the XAI factors and Immutable Ledger state.

---

## 📁 Folder Structure

```
SupplyChainFraudDetection/
├── ai_module/                 # Python scripts for PyTorch Geometric & Federated Learning
│   ├── dataset_generator.py   # Synthesizes a supply chain graph structure (benign + fraud nodes)
│   ├── gnn_model.py           # Core Pytorch module (GCN layers)
│   ├── federated_learning.py  # Simulates local client training and FedAvg
│   ├── xai_explainer.py       # Extracts feature and node importance using GNNExplainer
│   └── data/                  # Generated .pt graph datasets and .pth global model weights
├── backend/                   # FastAPI Server Layer
│   ├── main.py                # REST API endpoints, DB initialization, Mock Integrations
│   ├── requirements.txt       # Python Dependencies
│   └── supply_chain.db        # SQLite database storing raw transactions and risk scores
├── blockchain/                # Smart Contracts Layer (Hardhat)
│   ├── contracts/             # Solidity Code (SupplyChainAudit.sol)
│   ├── scripts/               # deploy.js
│   ├── hardhat.config.js      # Hardhat Blockchain config
│   └── package.json           # Ethers/Web3 dependencies
└── frontend/                  # Next.js Presentation Layer
    ├── src/app/
    │   ├── page.tsx           # Main Dashboard View (React, Tailwind, Framer Motion, Recharts)
    │   ├── layout.tsx         # Global Application Layout
    │   └── globals.css        # Custom Glassmorphism and animations
    ├── package.json           # React dependencies
    └── tailwind.config.ts     # Tailwind Setup
```

---

## 🛠️ Step-by-Step Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Setup the AI & Backend (Python + FastAPI)

Open a terminal and navigate to the `backend` folder:
```bash
cd backend
python -m venv venv

# Activate Virtual Environment
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt
```

Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```
> The API will be available at `http://localhost:8000/docs`.

### 2. Run the AI Simulation

Open a separate terminal and navigate to the `ai_module`:
```bash
cd ai_module

# 1. Generate Synthetic Supply Chain Data
python dataset_generator.py

# 2. Train the global GNN via Federated Learning Simulation
python federated_learning.py

# 3. View Explanation for Fraud Variables
python xai_explainer.py
```

### 3. Deploy the Smart Contract (Blockchain)

Open a separate terminal and navigate to the `blockchain` folder:
```bash
cd blockchain
npm install

# Compile the contract
npx hardhat compile

# Start local Hardhat node (In a separate terminal)
npx hardhat node

# Deploy the contract locally
npx hardhat run scripts/deploy.js --network localhost
```

### 4. Run the Next.js Frontend Dashboard

Open a separate terminal and navigate to the `frontend` folder:
```bash
cd frontend
npm install

# Start the Development Server
npm run dev
```
> Access the stunning dashboard at `http://localhost:3000`.

---

## 🎨 Design Philosophy
The UI relies on **Tailwind CSS** with a dark/neon aesthetic known as "Glassmorphism." Real-time state transitions are handled smoothly via **Framer Motion**, which produces dynamic pop-in animations when selecting fraudulent networks, ensuring an incredibly polished experience for the Final Year Project showcase.

## 🎓 B.Tech Submission Notes
- Ensure you understand the distinction between the simulated AI predictions (Backend) and the visual presentation (Frontend).
- The Federated Learning loop operates entirely locally on simulated split datasets to demonstrate the *concept* of FedAvg in supply chains.
- The Smart contract explicitly stores `txId` alongside the `dataHash` to verify the exact state of transactions across participants.
