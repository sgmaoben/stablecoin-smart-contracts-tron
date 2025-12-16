// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

/**
 * @title SignatureMultiSigWallet
 * @dev 基于签名验证的多签钱包合约
 *
 * 特性：
 * - 链下签名，链上验证（Gas 成本低）
 * - 防重放攻击（nonce + chainId + 合约地址）
 * - 支持任意合约调用
 * - 完整的事件日志
 *
 * 安全机制：
 * - Nonce：每个交易唯一标识，防止重复执行
 * - Chain ID：防止跨链重放攻击
 * - 合约地址：防止跨合约重放攻击
 * - 过期时间：交易自动过期（可选）
 */
contract SignatureMultiSigWallet {

    // ========================================
    // 状态变量
    // ========================================

    /// @dev 签名者地址数组
    address[] public signers;

    /// @dev 检查地址是否为签名者
    mapping(address => bool) public isSigner;

    /// @dev 需要的签名数量
    uint256 public requiredSignatures;

    /// @dev 已执行的 nonce，防止重放攻击
    mapping(uint256 => bool) public executedNonces;

    /// @dev 当前链 ID（部署时记录）
    uint256 public immutable CHAIN_ID;

    /// @dev EIP-191 前缀
    bytes constant private PREFIX = "\x19Tron Signed Message:\n32";

    // ========================================
    // 事件
    // ========================================

    /// @dev 交易执行成功
    event TransactionExecuted(
        address indexed executor,
        address indexed target,
        uint256 value,
        bytes data,
        uint256 indexed nonce,
        uint256 deadline
    );

    /// @dev 交易执行失败
    event TransactionFailed(
        address indexed executor,
        address indexed target,
        uint256 nonce,
        string reason
    );

    /// @dev 签名者变更
    event SignersChanged(
        address[] newSigners,
        uint256 newRequiredSignatures
    );

    // ========================================
    // 修饰器
    // ========================================

    /// @dev 只有签名者可以调用
    modifier onlySigner() {
        require(isSigner[msg.sender], "Not a signer");
        _;
    }

    /// @dev 只有本合约可以调用（用于 updateSigners）
    modifier onlySelf() {
        require(msg.sender == address(this), "Only self");
        _;
    }

    // ========================================
    // 构造函数
    // ========================================

    /**
     * @dev 构造函数
     * @param _signers 签名者地址数组
     * @param _requiredSignatures 需要的签名数量
     */
    constructor(address[] memory _signers, uint256 _requiredSignatures) {
        require(_signers.length > 0, "Signers required");
        require(
            _requiredSignatures > 0 && _requiredSignatures <= _signers.length,
            "Invalid required signatures"
        );

        // 初始化签名者
        for (uint256 i = 0; i < _signers.length; i++) {
            address signer = _signers[i];

            require(signer != address(0), "Invalid signer");
            require(!isSigner[signer], "Duplicate signer");

            isSigner[signer] = true;
            signers.push(signer);
        }

        requiredSignatures = _requiredSignatures;

        // 记录当前链 ID
        CHAIN_ID = block.chainid;
    }

    // ========================================
    // 接收 TRX
    // ========================================

    /// @dev 接收 TRX
    receive() external payable {}

    // ========================================
    // 核心功能：执行交易
    // ========================================

    /**
     * @dev 执行交易（验证签名后执行）
     *
     * @param target 目标合约地址
     * @param value 发送的 TRX 数量（wei）
     * @param data 调用数据
     * @param nonce 唯一标识（防重放）
     * @param deadline 过期时间（Unix 时间戳，0表示不过期）
     * @param signatures 签名数组
     */
    function executeTransaction(
        address target,
        uint256 value,
        bytes memory data,
        uint256 nonce,
        uint256 deadline,
        bytes[] memory signatures
    ) public {
        // 1. 检查签名数量
        require(
            signatures.length >= requiredSignatures,
            "Not enough signatures"
        );

        // 2. 检查 nonce（防重放）
        require(!executedNonces[nonce], "Transaction already executed");

        // 3. 检查过期时间
        if (deadline > 0) {
            require(block.timestamp <= deadline, "Transaction expired");
        }

        // 4. 计算交易 hash
        bytes32 txHash = getTransactionHash(target, value, data, nonce, deadline);

        // 5. 验证签名
        address[] memory recoveredSigners = new address[](signatures.length);
        for (uint256 i = 0; i < signatures.length; i++) {
            address recovered = recoverSigner(txHash, signatures[i]);

            // 检查是否为有效签名者
            require(isSigner[recovered], "Invalid signer");

            // 检查签名者不重复
            for (uint256 j = 0; j < i; j++) {
                require(recoveredSigners[j] != recovered, "Duplicate signature");
            }

            recoveredSigners[i] = recovered;
        }

        // 6. 标记 nonce 为已执行
        executedNonces[nonce] = true;

        // 7. 执行交易
        (bool success, bytes memory returnData) = target.call{value: value}(data);

        if (success) {
            emit TransactionExecuted(
                msg.sender,
                target,
                value,
                data,
                nonce,
                deadline
            );
        } else {
            // 提取错误信息
            string memory reason = _getRevertMsg(returnData);
            emit TransactionFailed(msg.sender, target, nonce, reason);
            revert(reason);
        }
    }

    // ========================================
    // 签名验证
    // ========================================

    /**
     * @dev 计算交易 hash
     *
     * @param target 目标合约地址
     * @param value TRX 数量
     * @param data 调用数据
     * @param nonce Nonce
     * @param deadline 过期时间
     * @return 交易 hash
     */
    function getTransactionHash(
        address target,
        uint256 value,
        bytes memory data,
        uint256 nonce,
        uint256 deadline
    ) public view returns (bytes32) {
        // 使用 EIP-191 标准
        return keccak256(abi.encodePacked(
            PREFIX,
            keccak256(abi.encodePacked(
                address(this),   // 合约地址（防跨合约重放）
                CHAIN_ID,         // 链 ID（防跨链重放）
                target,           // 目标合约
                value,            // TRX 数量
                data,             // 调用数据
                nonce,            // Nonce（防重放）
                deadline          // 过期时间
            ))
        ));
    }

    /**
     * @dev 从签名恢复签名者地址
     *
     * @param txHash 交易 hash
     * @param signature 签名（65 bytes）
     * @return 签名者地址
     */
    function recoverSigner(
        bytes32 txHash,
        bytes memory signature
    ) public pure returns (address) {
        require(signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        // 分解签名
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }

        // 调整 v（Tron 使用 27/28）
        if (v < 27) {
            v += 27;
        }

        require(v == 27 || v == 28, "Invalid signature v");

        // 恢复地址
        return ecrecover(txHash, v, r, s);
    }

    /**
     * @dev 验证签名是否有效（辅助函数）
     *
     * @param target 目标合约地址
     * @param value TRX 数量
     * @param data 调用数据
     * @param nonce Nonce
     * @param deadline 过期时间
     * @param signature 签名
     * @return 是否有效
     */
    function verifySignature(
        address target,
        uint256 value,
        bytes memory data,
        uint256 nonce,
        uint256 deadline,
        bytes memory signature
    ) public view returns (bool) {
        bytes32 txHash = getTransactionHash(target, value, data, nonce, deadline);
        address recovered = recoverSigner(txHash, signature);
        return isSigner[recovered];
    }

    // ========================================
    // 签名者管理
    // ========================================

    /**
     * @dev 更新签名者（只能通过多签调用自己来更新）
     *
     * @param _newSigners 新的签名者数组
     * @param _newRequiredSignatures 新的需要签名数
     */
    function updateSigners(
        address[] memory _newSigners,
        uint256 _newRequiredSignatures
    ) public onlySelf {
        require(_newSigners.length > 0, "Signers required");
        require(
            _newRequiredSignatures > 0 &&
            _newRequiredSignatures <= _newSigners.length,
            "Invalid required signatures"
        );

        // 清除旧签名者
        for (uint256 i = 0; i < signers.length; i++) {
            isSigner[signers[i]] = false;
        }
        delete signers;

        // 添加新签名者
        for (uint256 i = 0; i < _newSigners.length; i++) {
            address signer = _newSigners[i];

            require(signer != address(0), "Invalid signer");
            require(!isSigner[signer], "Duplicate signer");

            isSigner[signer] = true;
            signers.push(signer);
        }

        requiredSignatures = _newRequiredSignatures;

        emit SignersChanged(_newSigners, _newRequiredSignatures);
    }

    /**
     * @dev 获取所有签名者
     * @return 签名者地址数组
     */
    function getSigners() public view returns (address[] memory) {
        return signers;
    }

    /**
     * @dev 获取签名者数量
     * @return 签名者数量
     */
    function getSignersCount() public view returns (uint256) {
        return signers.length;
    }

    // ========================================
    // 查询函数
    // ========================================

    /**
     * @dev 检查 nonce 是否已执行
     * @param nonce Nonce
     * @return 是否已执行
     */
    function isNonceExecuted(uint256 nonce) public view returns (bool) {
        return executedNonces[nonce];
    }

    /**
     * @dev 获取合约信息
     * @return chainId 链 ID
     * @return signersCount 签名者数量
     * @return required 需要的签名数
     * @return balance 合约余额
     */
    function getInfo() public view returns (
        uint256 chainId,
        uint256 signersCount,
        uint256 required,
        uint256 balance
    ) {
        return (
            CHAIN_ID,
            signers.length,
            requiredSignatures,
            address(this).balance
        );
    }

    // ========================================
    // 内部函数
    // ========================================

    /**
     * @dev 提取错误信息
     * @param returnData 返回数据
     * @return 错误信息
     */
    function _getRevertMsg(bytes memory returnData)
        internal
        pure
        returns (string memory)
    {
        // 如果返回数据少于 68 字节，返回默认错误
        if (returnData.length < 68) return "Transaction failed";

        // 否则，提取 revert 信息
        assembly {
            returnData := add(returnData, 0x04)
        }
        return abi.decode(returnData, (string));
    }
}
