import torch
from torch_geometric.explain import Explainer, GNNExplainer
from gnn_model import FraudDetectionGNN

def explain_fraud_prediction(node_idx=0):
    print(f"Running GNNExplainer for Node {node_idx}...")
    
    # Load dataset
    try:
        data = torch.load('data/supply_chain_graph.pt')
    except Exception as e:
        print(f"Error loading data: {e}")
        print("Please generate the data first.")
        return
        
    # Load model
    model = FraudDetectionGNN()
    try:
        model.load_state_dict(torch.load('data/global_model.pth'))
    except Exception as e:
        print("Model not trained yet, initializing a random one for explanation demo.")
    
    model.eval()

    # Initialize Explainer
    explainer = Explainer(
        model=model,
        algorithm=GNNExplainer(epochs=200),
        explanation_type='model',
        node_mask_type='attributes',
        edge_mask_type='object',
        model_config=dict(
            mode='multiclass_classification',
            task_level='node',
            return_type='log_probs',
        ),
    )

    # Generate explanation for the specific node
    explanation = explainer(data.x, data.edge_index, index=node_idx)
    
    print("\n--- Explainable AI Results ---")
    print(f"Node {node_idx} original features: \n{data.x[node_idx]}")
    
    # Check if node mask exists (feature importance)
    if explanation.node_mask is not None:
        feature_importance = explanation.node_mask[node_idx]
        print(f"\nFeature Importance Scores for fraud classification: \n{feature_importance}")
        
    # Check if edge mask exists (subgraph importance)
    if explanation.edge_mask is not None:
        # Get top edges contributing to the decision
        mask = explanation.edge_mask
        top_edges = torch.topk(mask, k=min(10, mask.size(0)))
        print("\nTop 10 Supply Chain transactions (edges) contributing to this fraud prediction:")
        for idx in top_edges.indices:
            src, dst = data.edge_index[0, idx], data.edge_index[1, idx]
            print(f"Supplier {src.item()} -> Node {dst.item()} (Importance Score: {mask[idx].item():.4f})")

if __name__ == "__main__":
    explain_fraud_prediction(node_idx=5) # Example node
