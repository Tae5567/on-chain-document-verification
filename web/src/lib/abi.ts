// Human-readable ABI. Must match DocumentRegistry.sol exactly.
// (The full JSON ABI is in contracts/out/DocumentRegistry.sol/DocumentRegistry.json)
export const REGISTRY_ABI = [
  "function registerDocument(bytes32 docHash, string cid)",
  "function getDocument(bytes32 docHash) view returns (bool exists, address uploader, uint256 timestamp, string cid)",
  "event DocumentRegistered(bytes32 indexed docHash, address indexed uploader, string cid, uint256 timestamp)",
  "error AlreadyRegistered(bytes32 docHash)",
  "error EmptyCid()",
  "error ZeroHash()",
];