# 修复说明与安全指南

## 🔧 已修复的问题

### 1. Tron TVM 兼容性问题 ✅
**问题**: 配置使用了以太坊的 Istanbul EVM 版本，Tron TVM 不支持
**修复**:
- 移除了 `evmVersion: 'istanbul'` 配置
- 移除了 `viaIR: true` 选项
- Tron TVM 基于以太坊的 Byzantium 版本

**文件**: `tronbox.js:39-40`

---

### 2. EIP-712 签名不兼容 ✅
**问题**: `ERC20PermitUpgradeable` 使用 EIP-712 签名，Tron 不原生支持
**修复**:
- 移除了 `ERC20PermitUpgradeable` 依赖
- 改用基础的 `ERC20Upgradeable`
- Gas-less 交易功能已移除（Tron 上无法实现标准 EIP-712 permit）

**文件**: `contracts/Stablecoin.sol:5,10,52`

**影响**: README 中提到的 "gas-less transaction capability" 无法在 Tron 上使用。如需实现类似功能，需要使用 Tron 特有的方案（如手续费代付）。

---

### 3. 安全漏洞：transferFrom 缺少冻结检查 ✅
**问题**: 被冻结账户可以通过 `transferFrom` 绕过冻结机制
**修复**:
- 重载了 `transferFrom` 函数
- 添加了 `notFrozen(from)` 和 `notFrozen(to)` 修饰符
- 现在所有转账方式都会检查冻结状态

**文件**: `contracts/Stablecoin.sol:247-252`

---

### 4. Bug：autoBurn 函数变量命名冲突 ✅
**问题**: `address owner = owner()` 导致变量名与函数名冲突
**修复**:
- 改为 `address contractOwner = owner()`
- 明确变量用途，避免歧义

**文件**: `contracts/Stablecoin.sol:170`

---

### 5. 缺少 _update 重载 ✅
**问题**: `ERC20Upgradeable` 和 `ERC20PausableUpgradeable` 都实现了 `_update` hook
**修复**:
- 添加了 `_update` 函数重载
- 正确处理多重继承

**文件**: `contracts/Stablecoin.sol:259-261`

---

### 6. TransparentUpgradeableProxy 改进 ✅
**问题**:
- 缺少 EIP-1967 标准事件
- 无法查询当前实现地址
- 无法更换 admin

**修复**:
- 添加了 `Upgraded` 和 `AdminChanged` 事件
- 添加了 `implementation()` 查询函数
- 添加了 `changeAdmin()` 管理函数

**文件**: `contracts/TransparentUpgradeableProxy.sol:16-17,49,56-62,121-123`

---

### 7. 网络配置优化 ✅
**问题**:
- 使用通配符 `network_id: "*"`
- Gas 费用可能不足
- 缺少 Shasta 测试网配置

**修复**:
- 使用具体的网络 ID
- 将 fee_limit 从 1000 TRX 提升到 10000 TRX
- 添加了 Shasta 测试网配置

**文件**: `tronbox.js:12,19,21-27`

---

### 8. 🔴 关键安全问题：私钥泄露 ✅
**问题**:
- 真实私钥提交到 Git 仓库
- 所有环境使用相同私钥

**修复**:
- `.env` 改为模板格式
- 创建了 `.env.example` 文件
- 添加了私钥生成指南
- `.gitignore` 已包含 `.env`

**文件**: `.env`, `.env.example`

**⚠️ 重要提醒**:
```javascript
// 生成新私钥的方法：
const TronWeb = require('tronweb');
const account = TronWeb.utils.accounts.generateAccount();
console.log('Private Key:', account.privateKey);
console.log('Address:', account.address.base58);
```

---

## 🚀 部署指南

### 准备工作

1. **安装依赖**
```bash
npm install
```

2. **配置环境变量**
```bash
# 复制模板文件
cp .env.example .env

# 编辑 .env 文件，填入你的私钥
nano .env
```

3. **生成新私钥**（切勿使用仓库中的旧私钥）
```javascript
node -e "const TronWeb = require('tronweb'); const acc = TronWeb.utils.accounts.generateAccount(); console.log('Private:', acc.privateKey, '\nAddress:', acc.address.base58);"
```

### 编译合约

```bash
tronbox compile
```

### 部署到测试网（Nile）

```bash
# 确保 Nile 测试网账户有足够的 TRX（至少 10000 TRX）
# 可以从水龙头获取: https://nileex.io/join/getJoinPage

tronbox migrate --network nile
```

### 部署到 Shasta 测试网

```bash
tronbox migrate --network shasta
```

### 部署到主网

```bash
# ⚠️ 部署前请三次确认！
# 1. 私钥是否正确
# 2. 账户是否有足够的 TRX
# 3. 合约代码是否经过审计

tronbox migrate --network prod
```

---

## 📝 合约交互示例

### 初始化后的操作

```javascript
const TronWeb = require('tronweb');
const tronWeb = new TronWeb({
  fullHost: 'https://nile.trongrid.io',
  privateKey: 'YOUR_PRIVATE_KEY'
});

// 连接到已部署的代理合约
const stablecoin = await tronWeb.contract().at('PROXY_ADDRESS');

// 1. 铸币（仅 owner）
await stablecoin.mint('TARGET_ADDRESS', 1000000).send();

// 2. 设置 autoMintMaxLimit（仅 owner）
await stablecoin.setAutoMintMaxLimit(1000000).send();

// 3. 冻结账户（仅 owner）
await stablecoin.freezeAccount('ADDRESS_TO_FREEZE').send();

// 4. AutoMint（仅 autoOwner）
await stablecoin.autoMint('TARGET_ADDRESS', 1000, 0).send(); // seq 从 0 开始

// 5. 暂停合约（仅 owner）
await stablecoin.pause().send();

// 6. 转移所有权（两步验证）
await stablecoin.transferOwnership('NEW_OWNER').send();
// 新 owner 需要接受：
await stablecoin.acceptOwnership().send({ from: 'NEW_OWNER' });
```

---

## 🔒 安全最佳实践

### 1. 私钥管理
- ✅ 使用硬件钱包或 KMS 管理生产环境私钥
- ✅ 永远不要将私钥提交到版本控制
- ✅ 不同环境使用不同的私钥
- ✅ 定期轮换私钥

### 2. 部署前检查清单
- [ ] 合约代码已通过审计
- [ ] 所有测试通过
- [ ] 在测试网完整测试过
- [ ] Owner 地址设置正确
- [ ] AutoOwner 地址设置正确
- [ ] AutoMintMaxLimit 已设置合理值
- [ ] 准备好升级计划

### 3. 部署后检查
- [ ] 验证合约源码（如使用区块链浏览器）
- [ ] 测试所有核心功能
- [ ] 确认所有权正确
- [ ] 检查事件日志
- [ ] 备份所有部署地址和交易哈希

### 4. 运营建议
- 使用多签钱包管理 owner 权限
- 设置合理的 autoMintMaxLimit
- 监控合约事件和异常行为
- 准备应急响应计划
- 定期审查权限和余额

---

## 🐛 已知限制

1. **无 EIP-712 Permit**: Tron 不支持标准的 permit 功能
2. **Gas 费用**: Tron 使用带宽和能量系统，与以太坊不同
3. **地址格式**: Tron 使用 base58 地址（如 `TXxxx...`），而非十六进制
4. **编译器版本**: 必须使用 Tron 支持的 Solidity 版本

---

## 📚 参考资料

- [Tron 文档](https://developers.tron.network/)
- [TronBox 文档](https://github.com/tronprotocol/tronbox)
- [EIP-1967 透明代理](https://eips.ethereum.org/EIPS/eip-1967)
- [OpenZeppelin 升级合约](https://docs.openzeppelin.com/upgrades)

---

## 🆘 故障排除

### 编译错误
```bash
# 清理缓存后重新编译
rm -rf build/
tronbox compile
```

### 部署失败
1. 检查账户余额是否充足
2. 验证私钥格式正确
3. 确认网络连接正常
4. 查看详细错误日志

### 升级合约
```javascript
// 使用 ProxyAdmin 升级
const proxyAdmin = await tronWeb.contract().at('PROXY_ADMIN_ADDRESS');
await proxyAdmin.upgrade('PROXY_ADDRESS', 'NEW_IMPLEMENTATION_ADDRESS').send();
```

---

**最后更新**: 2025-11-28
**修复版本**: v2.0.0
