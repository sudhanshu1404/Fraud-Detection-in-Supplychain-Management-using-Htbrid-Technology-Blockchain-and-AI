"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Database,
  Link as LinkIcon,
  Search,
  Cpu,
  Fingerprint,
  Plus,
  User,
  X,
  Bell
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// --- INITIAL MOCK DATA ---
const generateRandomTx = () => {
  const isFraud = Math.random() > 0.85;
  return {
    tx_id: `TX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    amount: Math.floor(Math.random() * 50000) + 1000,
    sender: `Supplier-${Math.floor(Math.random() * 100)}`,
    receiver: `Retailer-${Math.floor(Math.random() * 50)}`,
    timestamp: new Date().toISOString(),
    is_fraud: isFraud ? 1 : 0,
    risk_score: isFraud ? (0.75 + Math.random() * 0.24) : (Math.random() * 0.4),
  };
};

const INITIAL_TRANSACTIONS = Array.from({ length: 10 }).map((_, i) => ({
  ...generateRandomTx(),
  timestamp: new Date(Date.now() - Math.random() * 10000000).toISOString(),
}));

const MOCK_CHART_DATA = [
  { name: 'Jan', fraud: 4, normal: 40 },
  { name: 'Feb', fraud: 3, normal: 30 },
  { name: 'Mar', fraud: 5, normal: 50 },
  { name: 'Apr', fraud: 2, normal: 45 },
  { name: 'May', fraud: 7, normal: 60 },
  { name: 'Jun', fraud: 1, normal: 55 },
];

export default function Dashboard() {
  const [currentUser] = useState("Admin-TechLead01");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTx, setSelectedTx] = useState<any>(null);

  const [xaiData, setXaiData] = useState<any>(null);
  const [blockchainData, setBlockchainData] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTxForm, setNewTxForm] = useState({ sender: '', receiver: '', amount: '' });

  const [toasts, setToasts] = useState<any[]>([]);

  // Hydration fix: load mock data only on client
  useEffect(() => {
    setTransactions(INITIAL_TRANSACTIONS);
  }, []);

  // Derived stats
  const totalTxs = transactions.length * 142;
  const fraudTxs = transactions.filter(t => t.is_fraud).length * 15;

  // Add toast helper
  const addToast = (msg: string, isAlert: boolean = false) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, isAlert }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Live auto-spawner to feel "attractive & working"
  useEffect(() => {
    const interval = setInterval(() => {
      const newTx = generateRandomTx();
      setTransactions(prev => [newTx, ...prev]);

      if (newTx.is_fraud === 1) {
        addToast(`🚨 High Risk Tx Detected: ${newTx.sender} to ${newTx.receiver}`, true);
      }
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectTx = (tx: any) => {
    setSelectedTx(tx);
    setBlockchainData(null);
    // Simulate XAI Explanation Fetch
    setXaiData({
      gcn_prediction: tx.is_fraud ? "Fraudulent" : "Normal",
      contributing_factors: tx.is_fraud ? [
        "Anomalous transaction volume",
        "Velocity of funds extremely high",
        "Unknown Sub-tier 3 node association"
      ] : ["Standard supplier routing", "Consistent transaction history"],
      subgraph_involved: [tx.sender, tx.receiver, `Intermediary-${Math.floor(Math.random() * 20)}`]
    });
  };

  const verifyBlockchain = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setBlockchainData({
        is_verified: true,
        verified_by: currentUser,
        block_hash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
        timestamp: new Date().toISOString()
      });
      setIsVerifying(false);
      addToast(`Block Hash Audited Successfully by ${currentUser}`);
    }, 1500);
  };

  const submitManualEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxForm.sender || !newTxForm.receiver || !newTxForm.amount) return;

    // Simulate AI check locally based on keywords or random
    const amt = parseFloat(newTxForm.amount);
    const suspiciousKeywords = ['unknown', 'shell', 'test'];
    const isSuspiciousString = suspiciousKeywords.some(k => newTxForm.sender.toLowerCase().includes(k) || newTxForm.receiver.toLowerCase().includes(k));

    // AI Mock Logic: if amount > 100k or has suspicious words, huge risk!
    let risk_score = 0.1;
    let is_fraud = 0;

    if (isSuspiciousString || amt > 100000) {
      risk_score = 0.85 + Math.random() * 0.14;
      is_fraud = 1;
    } else {
      risk_score = Math.random() * 0.4;
    }

    const newTx = {
      tx_id: `TX-MANUAL-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      amount: amt,
      sender: newTxForm.sender,
      receiver: newTxForm.receiver,
      timestamp: new Date().toISOString(),
      is_fraud,
      risk_score
    };

    setTransactions(prev => [newTx, ...prev]);
    setIsModalOpen(false);
    setNewTxForm({ sender: '', receiver: '', amount: '' });

    if (is_fraud === 1) {
      addToast(`⚠️ Self-Entry Flagged by AI: ${newTx.sender}`, true);
    } else {
      addToast(`✅ Self-Entry Verified Safe: ${newTx.sender}`);
    }
  };

  // Search Filter
  const filteredTransactions = useMemo(() => {
    if (!searchQuery) return transactions;
    const lowerQ = searchQuery.toLowerCase();
    return transactions.filter(t =>
      t.sender.toLowerCase().includes(lowerQ) ||
      t.receiver.toLowerCase().includes(lowerQ) ||
      t.tx_id.toLowerCase().includes(lowerQ)
    );
  }, [transactions, searchQuery]);

  return (
    <div className="min-h-screen text-slate-100 flex flex-col p-6 space-y-6 max-w-7xl mx-auto font-sans relative">

      {/* TOAST SYSTEM */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-2">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
              className={`p-3 rounded-lg shadow-lg border flex items-center space-x-3 backdrop-blur-md ${t.isAlert ? 'bg-red-900/80 border-red-500/50 text-red-100' : 'bg-slate-800/80 border-slate-600'}`}
            >
              {t.isAlert ? <ShieldAlert size={18} className="text-red-400" /> : <Bell size={18} className="text-primary" />}
              <span className="text-sm font-medium">{t.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* NEW ENTRY MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
              <h2 className="text-xl font-bold mb-4 flex items-center"><Activity className="mr-2 text-primary" /> Test Own Supplier Details</h2>
              <p className="text-xs text-slate-400 mb-6">Enter a custom transaction to test the FGNN Fraud risk score live.</p>

              <form onSubmit={submitManualEntry} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Sender Supplier Name</label>
                  <input required placeholder="e.g. ShellCorp-99" value={newTxForm.sender} onChange={e => setNewTxForm({ ...newTxForm, sender: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-primary focus:outline-none placeholder-slate-600" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Receiver Supplier/Retailer</label>
                  <input required placeholder="e.g. Retailer-A" value={newTxForm.receiver} onChange={e => setNewTxForm({ ...newTxForm, receiver: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-primary focus:outline-none placeholder-slate-600" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Transaction Amount ($)</label>
                  <input required type="number" placeholder="50000" value={newTxForm.amount} onChange={e => setNewTxForm({ ...newTxForm, amount: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-primary focus:outline-none placeholder-slate-600" />
                </div>
                <button type="submit" className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-2 rounded-lg mt-4 transition-colors">
                  Run AI Fraud Check & Inject
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-center glass-panel p-4 px-6">
        <div className="flex items-center space-x-3 w-full md:w-auto mb-4 md:mb-0">
          <div className="p-2 bg-primary/20 text-primary rounded-lg border border-primary/30 neon-border">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Supply Chain TrustNet</h1>
            <p className="text-xs text-slate-400 flex items-center mt-1">
              <User size={12} className="mr-1" /> Auditor: <span className="text-primary font-medium ml-1">{currentUser}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:space-x-4 w-full md:w-auto space-y-3 sm:space-y-0">
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center space-x-1 bg-emerald-600/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30 px-4 py-2 rounded-xl text-sm font-medium transition-all"
          >
            <Plus size={16} /> <span>New Test Entry</span>
          </button>

          <div className="flex space-x-4">
            <div className="flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/50 py-1.5 px-3 rounded-full border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></span>
              <span>GNN Engine Active</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/50 py-1.5 px-3 rounded-full border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-[pulse_2s_ease-in-out_infinite] shadow-[0_0_8px_#6366f1]"></span>
              <span>Hardhat Network</span>
            </div>
          </div>
        </div>
      </header>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Transactions" value={totalTxs.toLocaleString()} icon={<Database className="text-blue-400" />} trend="+12% this week" />
        <StatCard title="Fraud Flagged" value={fraudTxs.toString()} icon={<ShieldAlert className="text-red-400" />} trend="-4% this week" alert />
        <StatCard title="Active Nodes" value="1,248" icon={<Activity className="text-emerald-400" />} trend="Stable" />
        <StatCard title="Ledger Blocks" value="845,901" icon={<LinkIcon className="text-purple-400" />} trend="Syncing..." />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">

        {/* LEFT: TRANSACTION FEED WITH SEARCH */}
        <div className="lg:col-span-1 flex flex-col space-y-4">
          <div className="glass-panel p-4 flex-1 flex flex-col h-[650px]">
            <div className="flex flex-col mb-4 space-y-3">
              <h2 className="text-lg font-semibold flex items-center"><Activity className="mr-2 w-5 h-5 text-emerald-400" /> Live Network Feed</h2>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search supplier or Tx..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-sm rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-primary transition-colors placeholder-slate-600"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
              <AnimatePresence>
                {filteredTransactions.map((tx) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    key={tx.tx_id}
                    onClick={() => handleSelectTx(tx)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 relative overflow-hidden ${selectedTx?.tx_id === tx.tx_id ? 'bg-primary/20 border-primary neon-border flex-shrink-0' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-800/80 flex-shrink-0'}`}
                  >
                    {/* Live glow effect for newly spawned entries */}
                    {tx.tx_id.includes('MANUAL') && <div className="absolute top-0 right-0 w-2 h-2 mr-2 mt-2 rounded-full bg-yellow-400 shadow-[0_0_8px_#facc15] animate-pulse"></div>}

                    <div className="flex justify-between items-start">
                      <div className="font-mono text-[10px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{tx.tx_id}</div>
                      {tx.is_fraud === 1 ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 tracking-widest uppercase">FRAUD🚨</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">VERIFIED</span>
                      )}
                    </div>
                    <div className="mt-2.5 flex justify-between items-end">
                      <div className="flex flex-col space-y-1">
                        <div className="text-xs font-semibold text-slate-300">{tx.sender}</div>
                        <div className="text-[10px] text-slate-500 flex items-center">
                          <span className="inline-block w-4 border-b border-slate-600 mr-1"></span> {tx.receiver}
                        </div>
                      </div>
                      <div className="text-sm font-bold text-slate-200 bg-slate-900/50 px-2 py-1 rounded">
                        ${tx.amount.toLocaleString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
                {filteredTransactions.length === 0 && (
                  <div className="text-center text-slate-500 text-sm mt-10">No suppliers found matching "{searchQuery}"</div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT: DETAILS & EXPLAINABLE AI */}
        <div className="lg:col-span-2 flex flex-col space-y-6">

          <div className="glass-panel p-5 h-56 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-[100px] pointer-events-none"></div>
            <h2 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center">
              <Activity className="mr-2 w-4 h-4 text-primary" /> GNN Network Anomaly Detection
            </h2>
            <ResponsiveContainer width="100%" height="80%">
              <LineChart data={MOCK_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="fraud" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="normal" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <AnimatePresence mode="wait">
            {selectedTx ? (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1"
              >

                {/* Explainable AI Panel */}
                <div className="glass-panel p-6 relative overflow-hidden flex flex-col border-t-2 border-t-primary">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="flex items-center space-x-2 mb-6">
                    <Cpu className="text-primary" />
                    <h2 className="text-xl font-bold tracking-tight">Explainable AI <span className="text-sm font-normal text-slate-400">(XAI)</span></h2>
                  </div>

                  <div className="space-y-6 flex-1">
                    <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-700/50 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-slate-800 to-transparent pointer-events-none"></div>
                      <div className="text-xs text-slate-400 uppercase font-medium tracking-wide">Calculated Risk Score</div>
                      <div className="flex items-end space-x-2 mt-2">
                        <span className={`text-4xl font-black tabular-nums ${selectedTx.risk_score > 0.7 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {(selectedTx.risk_score * 100).toFixed(1)}<span className="text-2xl opacity-50">%</span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-800/80 h-2 mt-3 rounded-full overflow-hidden shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selectedTx.risk_score * 100}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className={`h-full ${selectedTx.risk_score > 0.7 ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-emerald-500 shadow-[0_0_10px_#10b981]'}`}
                        ></motion.div>
                      </div>
                    </div>

                    {xaiData && (
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Predictive Indicators</h3>
                          <ul className="space-y-2">
                            {xaiData.contributing_factors.map((factor: string, i: number) => (
                              <motion.li
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                                key={i} className="flex flex-col text-sm text-slate-300 bg-slate-800/30 px-3 py-2.5 rounded-lg border border-slate-700/30 hover:bg-slate-800/60 transition-colors"
                              >
                                <div className="flex items-center"><Activity size={12} className="mr-2 text-primary" /> {factor}</div>
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Linked Graph Nodes</h3>
                          <div className="flex flex-wrap gap-2">
                            {xaiData.subgraph_involved.map((node: string, i: number) => (
                              <span key={i} className="text-[11px] font-mono px-2.5 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-md">
                                {node}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Blockchain Verification Panel */}
                <div className="glass-panel p-6 relative overflow-hidden flex flex-col border-t-2 border-t-purple-500">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <LinkIcon className="text-purple-400" />
                      <h2 className="text-xl font-bold tracking-tight">Immutable Ledger</h2>
                    </div>
                  </div>

                  <div className="space-y-6 flex-1">
                    <div className="bg-slate-900/80 font-mono text-xs p-4 rounded-xl border border-slate-700/50 break-all text-slate-300 shadow-inner">
                      <div className="flex justify-between items-start mb-2 border-b border-slate-800 pb-2">
                        <span className="text-slate-500 uppercase font-sans font-bold">Receipt Details</span>
                        <Database size={14} className="text-slate-600" />
                      </div>
                      <div className="space-y-2.5 mt-3">
                        <div className="flex flex-col"><span className="text-slate-500 text-[10px] uppercase tracking-wider mb-0.5">TX ID:</span> <span className="text-slate-200">{selectedTx.tx_id}</span></div>
                        <div className="flex justify-between">
                          <div className="flex flex-col"><span className="text-slate-500 text-[10px] uppercase tracking-wider mb-0.5">Amount:</span> <span className="text-emerald-400 font-bold">${selectedTx.amount}</span></div>
                          <div className="flex flex-col text-right"><span className="text-slate-500 text-[10px] uppercase tracking-wider mb-0.5">Time:</span> <span className="text-slate-400">{new Date(selectedTx.timestamp).toLocaleTimeString()}</span></div>
                        </div>
                        <div className="flex flex-col"><span className="text-slate-500 text-[10px] uppercase tracking-wider mb-0.5">Routing Path:</span>
                          <span className="text-slate-300 bg-slate-800 px-2 py-1 rounded inline-block mt-1">{selectedTx.sender} <span className="text-primary mx-1">→</span> {selectedTx.receiver}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center flex-1 w-full">
                      {blockchainData ? (
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="flex flex-col items-center w-full space-y-3"
                        >
                          <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-1 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                            <ShieldCheck size={28} />
                          </div>
                          <h3 className="text-emerald-400 font-bold tracking-widest text-sm uppercase">Smart Contract Match</h3>

                          <div className="w-full bg-slate-900/80 p-3 rounded-lg border border-slate-700 mt-2 text-center text-xs space-y-2">
                            <p className="font-mono text-[10px] text-slate-400 break-all leading-relaxed">
                              {blockchainData.block_hash}
                            </p>
                            <div className="pt-2 border-t border-slate-800 flex items-center justify-center text-slate-300">
                              <User size={12} className="mr-1.5" /> Verified by: <span className="font-semibold text-purple-400 ml-1">{blockchainData.verified_by}</span>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <button
                          onClick={verifyBlockchain}
                          disabled={isVerifying}
                          className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all rounded-xl font-bold flex items-center justify-center space-x-2 text-white border border-purple-400/30 shadow-[0_0_20px_rgba(147,51,234,0.3)] disabled:opacity-50 disabled:shadow-none relative overflow-hidden group"
                        >
                          {isVerifying && <div className="absolute inset-0 bg-white/10 animate-pulse"></div>}
                          {isVerifying ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span className="tracking-wide">Querying Ethereum Testnet...</span>
                            </>
                          ) : (
                            <>
                              <Fingerprint size={18} className="group-hover:scale-110 transition-transform" />
                              <span className="tracking-wide">Execute Audit Proof</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel flex-1 flex flex-col items-center justify-center text-slate-500 p-8 border-dashed border-2 border-slate-700/50 bg-slate-900/30"
              >
                <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6 border border-slate-700/50">
                  <Activity size={32} className="text-slate-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-400 mb-2">No Transaction Selected</h3>
                <p className="max-w-xs text-center text-sm">Select any node from the Live Network Feed to extract AI Explanations and verify Blockchain integrity.</p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, alert = false }: any) {
  return (
    <div className={`glass-panel p-5 flex flex-col relative overflow-hidden group hover:bg-slate-800/60 transition-colors ${alert ? 'border-red-500/30' : ''}`}>
      {alert && <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/10 rounded-bl-[100px] blur-2xl"></div>}
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{title}</h3>
        <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 group-hover:scale-110 transition-transform">{icon}</div>
      </div>
      <div className="text-3xl font-black tracking-tight text-white mb-2 tabular-nums">{value}</div>
      <div className="text-xs font-medium text-slate-500 mt-auto">{trend}</div>
    </div>
  );
}
