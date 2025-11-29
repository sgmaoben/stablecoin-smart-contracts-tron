// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Utils.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import "@openzeppelin/contracts/interfaces/IERC1967.sol";

/**
 * @title CustomTransparentProxy

/**
 * @dev Interface for {TransparentUpgradeableProxy}
 */
interface ITransparentUpgradeableProxy is IERC1967 {
    function upgradeToAndCall(address newImplementation, bytes calldata data) external payable;
}

/**
 * @dev Custom TransparentUpgradeableProxy that accepts an existing ProxyAdmin address
 */
contract CustomTransparentProxy is ERC1967Proxy {
    // An immutable address for the admin to avoid unnecessary SLOADs before each call
    address private immutable _admin;

    /**
     * @dev The proxy caller is the current admin, and can't fallback to the proxy target.
     */
    error ProxyDeniedAdminAccess();

    /**
     * @dev Initializes an upgradeable proxy managed by an EXISTING ProxyAdmin instance at `admin`,
     * backed by the implementation at `_logic`, and optionally initialized with `_data`.
     *
     * @param _logic Address of the implementation contract
     * @param admin Address of the existing ProxyAdmin contract (must be already deployed)
     * @param _data Initialization data for the implementation
     *
     * Requirements:
     * - `_logic` must be a contract address
     * - `admin` must be a contract address (the deployed ProxyAdmin)
     */
    constructor(
        address _logic,
        address admin,
        bytes memory _data
    ) payable ERC1967Proxy(_logic, _data) {
        // Validate that admin is a contract
        require(admin != address(0), "CustomTransparentProxy: admin is zero address");
        require(admin.code.length > 0, "CustomTransparentProxy: admin must be a contract");

        _admin = admin;
        // Set the storage value and emit an event for ERC-1967 compatibility
        ERC1967Utils.changeAdmin(_proxyAdmin());
    }

    /**
     * @dev Returns the admin of this proxy.
     */
    function _proxyAdmin() internal view virtual returns (address) {
        return _admin;
    }

    /**
     * @dev If caller is the admin process the call internally, otherwise transparently fallback to the proxy behavior.
     */
    function _fallback() internal virtual override {
        if (msg.sender == _proxyAdmin()) {
            if (msg.sig != ITransparentUpgradeableProxy.upgradeToAndCall.selector) {
                revert ProxyDeniedAdminAccess();
            } else {
                _dispatchUpgradeToAndCall();
            }
        } else {
            super._fallback();
        }
    }

    /**
     * @dev Upgrade the implementation of the proxy.
     *
     * Requirements:
     *
     * - If `data` is empty, `msg.value` must be zero.
     */
    function _dispatchUpgradeToAndCall() private {
        (address newImplementation, bytes memory data) = abi.decode(msg.data[4:], (address, bytes));
        ERC1967Utils.upgradeToAndCall(newImplementation, data);
    }
}
