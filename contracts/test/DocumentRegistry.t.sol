// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract DocumentRegistryTest is Test {
    DocumentRegistry registry;
    address alice = makeAddr("alice"); // a fake test address
    bytes32 constant HASH = keccak256("any 32 bytes work for tests");
    string constant CID = "bafkreitestcid";

    // Re-declared to tell Foundry which event to expect
    event DocumentRegistered(bytes32 indexed docHash, address indexed uploader, string cid, uint256 timestamp);

    // Runs before every test: fresh contract each time
    function setUp() public {
        registry = new DocumentRegistry();
    }

    function test_RegisterStoresRecord() public {
        vm.warp(1_700_000_000);      // cheatcode: set block.timestamp
        vm.prank(alice);             // cheatcode: next call comes from alice
        registry.registerDocument(HASH, CID);

        (bool exists, address uploader, uint256 ts, string memory cid) = registry.getDocument(HASH);
        assertTrue(exists);
        assertEq(uploader, alice);
        assertEq(ts, 1_700_000_000);
        assertEq(cid, CID);
    }

    function test_EmitsEvent() public {
        // check topic1 (hash), topic2 (uploader), and the data (cid, timestamp)
        vm.expectEmit(true, true, false, true);
        emit DocumentRegistered(HASH, alice, CID, block.timestamp);

        vm.prank(alice);
        registry.registerDocument(HASH, CID);
    }

    function test_UnknownHashDoesNotExist() public view {
        (bool exists,,,) = registry.getDocument(HASH);
        assertFalse(exists);
    }

    function test_RevertWhen_AlreadyRegistered() public {
        registry.registerDocument(HASH, CID);
        vm.expectRevert(abi.encodeWithSelector(DocumentRegistry.AlreadyRegistered.selector, HASH));
        registry.registerDocument(HASH, CID);
    }

    function test_RevertWhen_ZeroHash() public {
        vm.expectRevert(DocumentRegistry.ZeroHash.selector);
        registry.registerDocument(bytes32(0), CID);
    }

    function test_RevertWhen_EmptyCid() public {
        vm.expectRevert(DocumentRegistry.EmptyCid.selector);
        registry.registerDocument(HASH, "");
    }

    // Fuzz test: Foundry runs this 256 times with random inputs
    function testFuzz_AnyHashAndCid(bytes32 docHash, string memory cid) public {
        vm.assume(docHash != bytes32(0));
        vm.assume(bytes(cid).length > 0);

        vm.prank(alice);
        registry.registerDocument(docHash, cid);

        (bool exists, address uploader,, string memory storedCid) = registry.getDocument(docHash);
        assertTrue(exists);
        assertEq(uploader, alice);
        assertEq(storedCid, cid);
    }
}