// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title DocumentRegistry
/// @notice Stores proof that a document existed at a point in time.

contract DocumentRegistry {
    // One record per document. address (20 bytes) + uint64 (8 bytes)
    // fit in a single 32-byte storage slot, which saves gas.
    struct Document {
        address uploader;   // who registered it
        uint64 timestamp;   // when (seconds since 1970, from the block)
        string cid;         // where the file lives on IPFS
    }

    // hash => record. A mapping is like a dictionary / hash map.
    mapping(bytes32 => Document) private documents;

    // Events 
    event DocumentRegistered(
        bytes32 indexed docHash,
        address indexed uploader,
        string cid,
        uint256 timestamp
    );

  
    error AlreadyRegistered(bytes32 docHash);
    error EmptyCid();
    error ZeroHash();

    /// @notice Register a document's hash and its IPFS CID.
    /// @dev This WRITES to the chain, so it needs a signed transaction and gas.
    function registerDocument(bytes32 docHash, string calldata cid) external {
        if (docHash == bytes32(0)) revert ZeroHash();
        if (bytes(cid).length == 0) revert EmptyCid();
        // timestamp == 0 means "never registered"
        if (documents[docHash].timestamp != 0) revert AlreadyRegistered(docHash);

        documents[docHash] = Document({
            uploader: msg.sender,            // the wallet that signed the tx
            timestamp: uint64(block.timestamp),
            cid: cid
        });

        emit DocumentRegistered(docHash, msg.sender, cid, block.timestamp);
    }

    /// @notice Look up a hash
    function getDocument(bytes32 docHash)
        external
        view
        returns (bool exists, address uploader, uint256 timestamp, string memory cid)
    {
        Document storage d = documents[docHash];
        return (d.timestamp != 0, d.uploader, d.timestamp, d.cid);
    }
}