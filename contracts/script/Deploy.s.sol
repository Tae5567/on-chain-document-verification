// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract Deploy is Script {
    function run() external returns (DocumentRegistry registry) {
        vm.startBroadcast();           // everything until stopBroadcast is sent as real txs
        registry = new DocumentRegistry();
        vm.stopBroadcast();
        console.log("DocumentRegistry deployed at:", address(registry));
    }
}