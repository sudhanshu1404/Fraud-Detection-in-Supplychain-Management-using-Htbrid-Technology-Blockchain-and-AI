import torch
from gnn_model import FraudDetectionGNN
from dataset_generator import generate_supply_chain_data
import copy

def fed_avg(models):
    """
    Simulates Federated Averaging (FedAvg) of multiple client models.
    """
    global_model = FraudDetectionGNN()
    global_dict = global_model.state_dict()
    
    for k in global_dict.keys():
        # Average the weights of all clients for layer k
        global_dict[k] = torch.stack([client.state_dict()[k] for client in models], 0).mean(0)
    
    global_model.load_state_dict(global_dict)
    return global_model

def simulate_federated_learning(num_clients=3, epochs_per_client=5):
    print("Start Federated Learning Simulation...")
    
    # 1. Initialize Global Model
    global_model = FraudDetectionGNN()
    
    # 2. Simulate Local Clients Data
    clients_data = []
    for i in range(num_clients):
        # Each client gets a slightly different seed graph
        clients_data.append(generate_supply_chain_data(num_nodes=300, num_fraud=15, seed=100+i))

    client_models = [copy.deepcopy(global_model) for _ in range(num_clients)]
    optimizers = [torch.optim.Adam(model.parameters(), lr=0.01) for model in client_models]
    
    # 3. Dummy Communication Round
    for client_idx in range(num_clients):
        model = client_models[client_idx]
        optimizer = optimizers[client_idx]
        data = clients_data[client_idx]
        model.train()
        
        for epoch in range(epochs_per_client):
            optimizer.zero_grad()
            out = model(data.x, data.edge_index)
            # Use negative log likelihood loss
            loss = torch.nn.functional.nll_loss(out, data.y)
            loss.backward()
            optimizer.step()
        print(f"Client {client_idx + 1} local training completed. Final Loss: {loss.item():.4f}")
        
    # 4. Global Aggregation
    global_model = fed_avg(client_models)
    
    # Save the aggregated global model
    torch.save(global_model.state_dict(), 'data/global_model.pth')
    print("FedAvg completed. Global model updated and saved to 'data/global_model.pth'.")

if __name__ == "__main__":
    simulate_federated_learning()
