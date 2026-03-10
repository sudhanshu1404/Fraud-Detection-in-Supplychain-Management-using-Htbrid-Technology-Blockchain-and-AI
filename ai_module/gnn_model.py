import torch
import torch.nn.functional as F
from torch_geometric.nn import GCNConv

class FraudDetectionGNN(torch.nn.Module):
    def __init__(self, in_channels=5, hidden_channels=32, out_channels=2):
        super(FraudDetectionGNN, self).__init__()
        # Graph Convolutional Network layers
        self.conv1 = GCNConv(in_channels, hidden_channels)
        self.conv2 = GCNConv(hidden_channels, hidden_channels)
        self.conv3 = GCNConv(hidden_channels, out_channels)

    def forward(self, x, edge_index):
        # First hop
        x = self.conv1(x, edge_index)
        x = F.relu(x)
        x = F.dropout(x, p=0.3, training=self.training)
        
        # Second hop (to capture more supply chain context)
        x = self.conv2(x, edge_index)
        x = F.relu(x)
        x = F.dropout(x, p=0.3, training=self.training)
        
        # Output classification
        x = self.conv3(x, edge_index)
        # Log Softmax for NLL Loss classification
        return F.log_softmax(x, dim=1)
