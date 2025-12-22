// SPDX-License-Identifier: MIT

pragma solidity ^0.8.22;

// File: contracts/TRC20TransparentProxy.sol

/**
 * @dev Custom TRC20TransparentProxy that accepts an existing ProxyAdmin address
 */
contract TRC20TransparentProxy {
    // EIP-1967 style slots（避免 storage 冲突）
    bytes32 private constant IMPLEMENTATION_SLOT =
        bytes32(uint256(keccak256("tron.proxy.implementation")) - 1);

    bytes32 private constant ADMIN_SLOT =
        bytes32(uint256(keccak256("tron.proxy.admin")) - 1);

    event Upgraded(address indexed implementation);
    event AdminChanged(address oldAdmin, address newAdmin);

    /**
     * @dev Initializes the proxy with an implementation, admin, and optional initialization data
     * @param _implementation Address of the implementation contract
     * @param _admin Address of the admin (typically a ProxyAdmin contract)
     * @param _initData Optional initialization call data
     */
    constructor(address _implementation, address _admin, bytes memory _initData) {
        require(_admin != address(0), "TRC20TransparentProxy: admin is zero");
        _setAdmin(_admin);
        _setImplementation(_implementation);

        // optional initialize call
        if (_initData.length > 0) {
            (bool ok, ) = _implementation.delegatecall(_initData);
            require(ok, "init failed");
        }
    }

    /* ========= admin ========= */

    modifier onlyAdmin() {
        require(msg.sender == _admin(), "not admin");
        _;
    }

    function admin() external view returns (address) {
        return _admin();
    }

    function implementation() external view returns (address) {
        return _implementation();
    }

    function changeAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "zero admin");
        address old = _admin();
        _setAdmin(newAdmin);
        emit AdminChanged(old, newAdmin);
    }

    function upgradeTo(address newImplementation) external onlyAdmin {
        require(newImplementation != address(0), "zero impl");
        _setImplementation(newImplementation);
        emit Upgraded(newImplementation);
    }

    /* ========= fallback ========= */

    /**
     * @dev Transparent proxy pattern:
     * - If caller is admin: block delegation to prevent function selector conflicts
     * - If caller is not admin: delegate all calls to implementation
     *
     * This prevents the admin from accidentally calling implementation functions
     * and ensures clean separation between proxy management and business logic.
     */
    fallback() external payable {
        // Admin can only call the explicit management functions defined above
        // Admin cannot interact with the implementation contract
        require(msg.sender != _admin(), "TRC20TransparentProxy: admin cannot fallback");
        _delegate(_implementation());
    }

    receive() external payable {
        // Admin should not send TRX directly to the proxy
        require(msg.sender != _admin(), "TRC20TransparentProxy: admin cannot fallback");
        _delegate(_implementation());
    }

    /* ========= internal ========= */

    function _delegate(address impl) internal {
        assembly {
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(
                gas(),
                impl,
                0,
                calldatasize(),
                0,
                0
            )
            returndatacopy(0, 0, returndatasize())
            switch result
            case 0 {
                revert(0, returndatasize())
            }
            default {
                return(0, returndatasize())
            }
        }
    }

    function _implementation() internal view returns (address impl) {
        bytes32 slot = IMPLEMENTATION_SLOT;
        assembly {
            impl := sload(slot)
        }
    }

    function _admin() internal view returns (address adm) {
        bytes32 slot = ADMIN_SLOT;
        assembly {
            adm := sload(slot)
        }
    }

    function _setImplementation(address impl) internal {
        bytes32 slot = IMPLEMENTATION_SLOT;
        assembly {
            sstore(slot, impl)
        }
    }

    function _setAdmin(address adm) internal {
        bytes32 slot = ADMIN_SLOT;
        assembly {
            sstore(slot, adm)
        }
    }
}

