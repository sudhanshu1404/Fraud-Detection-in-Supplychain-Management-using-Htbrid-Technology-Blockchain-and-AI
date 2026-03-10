import torch
from torch_geometric.data import Data
import networkx as nx
import random
import os

def generate_supply_chain_data(num_nodes=500, num_fraud=25, seed=42):
    random.seed(seed)
    torch.manual_seed(seed)
    # Erdos-Renyi graph representing supply chain transactions
    G = nx.erdos_renyi_graph(num_nodes, p=0.02, directed=True, seed=seed)
    
    # Node features: 5 dimensions (e.g. volume, transaction count, geo-risk, history score, supplier tier)
    x = torch.rand((num_nodes, 5), dtype=torch.float)
    
    # Labels (0 = Normal, 1 = Fraud)
    y = torch.zeros(num_nodes, dtype=torch.long)
    fraud_indices = random.sample(range(num_nodes), num_fraud)
    y[fraud_indices] = 1
    
    # Introduce anomalies into the features for fraud indices
    x[fraud_indices] += torch.rand((num_fraud, 5)) * 1.5 
    
    edges = list(G.edges())
    # edge_index expected shape is [2, num_edges]
    edge_index = torch.tensor(edges, dtype=torch.long).t().contiguous()
    
    data = Data(x=x, edge_index=edge_index, y=y)
    
    os.makedirs('data', exist_ok=True)
    torch.save(data, 'data/supply_chain_graph.pt')
    print(f"Generated a Supply Chain graph with {num_nodes} nodes and {len(edges)} edges.")
    print(f"Dataset saved to 'data/supply_chain_graph.pt'")
    
    return data

if __name__ == "__main__":
    generate_supply_chain_data()
