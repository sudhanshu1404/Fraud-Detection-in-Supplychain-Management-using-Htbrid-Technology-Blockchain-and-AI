from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
import random
import time
import os

app = FastAPI(title="Supply Chain Fraud Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "supply_chain.db"

def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS transactions
                 (tx_id TEXT PRIMARY KEY, amount REAL, sender TEXT, receiver TEXT, timestamp REAL, is_fraud INTEGER, risk_score REAL)''')
    conn.commit()
    conn.close()

# Initialize DB on startup
@app.on_event("startup")
def startup():
    init_db()

class Transaction(BaseModel):
    tx_id: str
    amount: float
    sender: str
    receiver: str

class BlockchainVerification(BaseModel):
    tx_id: str
    is_verified: bool
    block_hash: str
    timestamp: float

@app.post("/api/transactions/")
def create_transaction(tx: Transaction, db: sqlite3.Connection = Depends(get_db)):
    c = db.cursor()
    # Dummy Risk AI inference
    risk_score = min(random.random() * (tx.amount/1000), 1.0)
    is_fraud = 1 if risk_score > 0.8 else 0
    t = time.time()
    
    try:
        c.execute('INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?, ?)', 
                  (tx.tx_id, tx.amount, tx.sender, tx.receiver, t, is_fraud, risk_score))
        db.commit()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Transaction already exists")
    
    return {"status": "success", "tx_id": tx.tx_id, "risk_score": risk_score, "is_fraud": is_fraud}

@app.get("/api/transactions/")
def get_transactions(limit: int = 50, db: sqlite3.Connection = Depends(get_db)):
    c = db.cursor()
    c.execute('SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?', (limit,))
    rows = c.fetchall()
    return [dict(row) for row in rows]

@app.get("/api/fraud-check/{tx_id}")
def run_ai_inference(tx_id: str, db: sqlite3.Connection = Depends(get_db)):
    c = db.cursor()
    c.execute('SELECT * FROM transactions WHERE tx_id=?', (tx_id,))
    row = c.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Transaction not found")
        
    # Simulate GNN Explainer
    explainer_nodes = [f"Supplier-{random.randint(1,100)}" for _ in range(3)]
    explanation = {
        "tx_id": tx_id,
        "risk_score": row['risk_score'],
        "gcn_prediction": "Fraudulent" if row['is_fraud'] == 1 else "Normal",
        "contributing_factors": [
            "High frequency of recent transactions",
            "Geographic mismatch",
            "Anomalous transaction amount"
        ],
        "subgraph_involved": explainer_nodes
    }
    return explanation

@app.get("/api/blockchain-verify/{tx_id}", response_model=BlockchainVerification)
def verify_blockchain(tx_id: str):
    # Simulate Blockchain Verification (ethers.js contract read)
    return BlockchainVerification(
        tx_id=tx_id,
        is_verified=True,
        block_hash=f"0x{random.randbytes(32).hex()}",
        timestamp=time.time() - 1000
    )

@app.get("/health")
def health_check():
    return {"status": "ok", "db_initialized": os.path.exists(DB_PATH)}
