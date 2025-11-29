// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/interfaces/IERC1967.sol";

/**
 * @title ProxyAdmin
 * @dev based on OpenZeppelin ProxyAdmin v5.4.0

/**
 * @dev ITransparentUpgradeableProxy 接口
 */
interface ITransparentUpgradeableProxy is IERC1967 {
    function upgradeToAndCall(address, bytes calldata) external payable;
}

contract ProxyAdmin is Ownable {
    /*
     * @dev 
     * @param initialOwner 
     */
    constructor(address initialOwner) Ownable(initialOwner) {}

    /*
     * @dev upgrade
     * @param proxy 
     * @param implementation 
     * @param data 
     */
    function upgradeAndCall(
        ITransparentUpgradeableProxy proxy,
        address implementation,
        bytes memory data
    ) public payable virtual onlyOwner {
        proxy.upgradeToAndCall{value: msg.value}(implementation, data);
    }

    /*
     * @dev return ProxyAdmin version
     */
    function version() external pure returns (string memory) {
        return "SafeProxyAdmin v1.0.0 (OpenZeppelin v5.4.0)";
    }
}
