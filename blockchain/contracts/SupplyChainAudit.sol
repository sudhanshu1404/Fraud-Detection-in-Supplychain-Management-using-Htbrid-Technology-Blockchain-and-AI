// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SupplyChainAudit
 * @dev Immutable ledger for Supply Chain Transactions and AI Model Updates
 */
contract SupplyChainAudit {
    
    struct TransactionRecord {
        string txId;
        string dataHash;
        uint256 timestamp;
        string recordedBy;
    }

    struct ModelUpdateRecord {
        string updateId;
        string modelHash;
        uint256 timestamp;
        string recordedBy;
    }

    mapping(string => TransactionRecord) public transactions;
    mapping(string => ModelUpdateRecord) public modelUpdates;
    
    event TransactionRecorded(string txId, string dataHash, uint256 timestamp);
    event ModelUpdateRecorded(string updateId, string modelHash, uint256 timestamp);

    function recordTransaction(string memory _txId, string memory _dataHash, string memory _recordedBy) public {
        require(bytes(transactions[_txId].txId).length == 0, "Transaction already recorded");
        
        transactions[_txId] = TransactionRecord({
            txId: _txId,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            recordedBy: _recordedBy
        });
        
        emit TransactionRecorded(_txId, _dataHash, block.timestamp);
    }

    function recordModelUpdate(string memory _updateId, string memory _modelHash, string memory _recordedBy) public {
        require(bytes(modelUpdates[_updateId].updateId).length == 0, "Model update already recorded");
        
        modelUpdates[_updateId] = ModelUpdateRecord({
            updateId: _updateId,
            modelHash: _modelHash,
            timestamp: block.timestamp,
            recordedBy: _recordedBy
        });
        
        emit ModelUpdateRecorded(_updateId, _modelHash, block.timestamp);
    }

    function getTransaction(string memory _txId) public view returns (string memory, string memory, uint256, string memory) {
        TransactionRecord memory record = transactions[_txId];
        require(bytes(record.txId).length > 0, "Transaction not found");
        return (record.txId, record.dataHash, record.timestamp, record.recordedBy);
    }
}
