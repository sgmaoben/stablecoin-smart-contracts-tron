# 🪙 Stablecoin Smart Contracts - Tron (v3.0)

安全、可升级的 ERC20 稳定币智能合约系统，专为 Tron 区块链设计。

## ✨ 特性

- ✅ **安全可升级** - 基于 OpenZeppelin v5.4.0（经过安全审计）
- ✅ **透明代理** - 完整的透明代理模式，Admin 无法调用实现合约
- ✅ **Tron 兼容** - 专为 Tron 区块链优化
- ✅ **高级功能** - Mint/Burn、Pause/Unpause、Freeze/Unfreeze
- ✅ **标准合规** - 符合 ERC20 和 ERC-1967 标准

## 🏗️ 架构

```
用户
  ↓
CustomTransparentProxy (主合约地址 - 永久不变)
  ↓
Stablecoin Implementation (可升级的业务逻辑)

SafeProxyAdmin (升级管理器)
  ↓
CustomTransparentProxy (仅用于升级操作)
```

**关键组件**：
- **CustomTransparentProxy** - Tron 兼容的透明代理合约
- **SafeProxyAdmin** - 安全的升级管理器（基于 OpenZeppelin）
- **Stablecoin** - 可升级的 ERC20 实现

## 🚀 快速开始

### 安装

```bash
npm install
```

### 配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env，填写：
# - 私钥 (PRIVATE_KEY_NILE, PRIVATE_KEY_SHASTA, PRIVATE_KEY_PROD)
# - 节点地址 (FULL_NODE_NILE, FULL_NODE_PROD)
```

### 编译

```bash
npm run compile
```

### 部署

```bash
# 部署到 Nile 测试网
npm run deploy:nile

# 部署到 Shasta 测试网
npm run deploy:shasta

# 部署到主网
npm run deploy:prod
```

部署完成后，合约地址会保存在 `deployments/<network>.json`

## 🔄 升级合约

```bash
# 1. 修改 contracts/Stablecoin.sol，添加新功能或修复 bug

# 2. 重新编译
npm run compile

# 3. 升级（自动部署新实现并升级）
npm run upgrade:nile  # 或 upgrade:shasta
```

**重要**：
- ✅ Proxy 地址永久不变，用户无需更新
- ✅ 所有状态数据（余额、owner 等）保持不变
- ⚠️ 不要改变已有状态变量的顺序或类型

## 📝 使用示例

### 连接到合约

```javascript
const TronWeb = require('tronweb');
const tronWeb = new TronWeb({
  fullHost: 'https://nile.trongrid.io',
  privateKey: 'YOUR_PRIVATE_KEY'
});

// 加载部署信息
const deployment = require('./deployments/nile.json');

// 连接到 Proxy（主合约）
const StablecoinABI = require('./build/contracts/Stablecoin.json').abi;
const stablecoin = await tronWeb.contract(StablecoinABI, deployment.proxy);
```

### 基本操作

```javascript
// 查询信息
const name = await stablecoin.name().call();
const symbol = await stablecoin.symbol().call();
console.log(`${name} (${symbol})`);

// Mint 代币（需要 owner 权限）
await stablecoin.mint('TRecipientAddress...', 1000 * 1e6).send({ feeLimit: 1e8 });

// 查询余额
const balance = await stablecoin.balanceOf('TAddress...').call();
console.log(`Balance: ${balance / 1e6}`);

// 转账
await stablecoin.transfer('TToAddress...', 100 * 1e6).send({ feeLimit: 1e8 });

// 暂停/恢复（需要 owner 权限）
await stablecoin.pause().send({ feeLimit: 1e8 });
await stablecoin.unpause().send({ feeLimit: 1e8 });

// 冻结/解冻地址（需要 owner 权限）
await stablecoin.freezeAccount('TAddress...').send({ feeLimit: 1e8 });
await stablecoin.unfreezeAccount('TAddress...').send({ feeLimit: 1e8 });
```

## 📄 合约验证

### 生成扁平化文件

```bash
npm run flatten:all
```

生成的文件位于 `verify-flattened/` 目录：
- `Stablecoin_flat.sol`
- `ProxyAdmin_flat.sol`
- `CustomTransparentProxy_flat.sol`

### 在 TronScan 验证

1. 访问合约页面（例如：https://nile.tronscan.org/#/contract/[地址]）
2. 点击 "Contract" → "Verify Contract"
3. 填写信息：
   - Compiler: `v0.8.22+commit.5ed3e10f`
   - Optimization: `Yes (200 runs)`
   - License: `MIT`
4. 粘贴对应的扁平化代码
5. 提交验证

## 🔒 安全特性

### 透明代理模式

- ✅ **Admin 隔离** - SafeProxyAdmin（admin）不能调用 Stablecoin 的函数
- ✅ **权限控制** - 只有 ProxyAdmin owner 可以升级合约
- ✅ **防止冲突** - 使用标准接口，避免函数选择器冲突

### 基于 OpenZeppelin

- ✅ 使用经过广泛审计的 OpenZeppelin v5.4.0 代码
- ✅ 符合 ERC-1967 代理标准
- ✅ 移除了所有危险函数（如 callProxy）

### 安全建议

- 🔒 **保护私钥** - 永远不要泄露私钥，不要提交 .env 到 Git
- 🔑 **ProxyAdmin Owner** - 拥有最高权限，建议主网使用多签钱包
- 🧪 **充分测试** - 部署到主网前，在测试网充分测试所有功能
- ✅ **使用 Proxy 地址** - 所有交互使用 Proxy 地址，不要使用 Implementation 地址

## 📁 项目结构

```
stablecoin-smart-contracts-tron/
├── contracts/
│   ├── Stablecoin.sol                    # 主合约（可升级）
│   ├── SafeProxyAdmin.sol                # 升级管理器（基于 OZ）
│   ├── CustomTransparentProxy.sol        # 透明代理（Tron 兼容）
│   └── unsafe-backup/                    # 旧的不安全合约（备份）
│
├── migrations/
│   ├── 1_initial_migrations.js
│   └── 2_deploy_contracts.js             # 安全部署脚本
│
├── scripts/
│   ├── upgrade.js                        # 升级脚本
│   ├── flatten.js                        # 扁平化脚本
│   └── ...
│
├── deployments/                          # 部署信息
│   ├── nile.json
│   └── ...
│
├── .env.example                          # 环境变量模板
├── package.json
└── tronbox.js                            # TronBox 配置
```

## 🛠️ 可用命令

```bash
# 编译
npm run compile              # 编译所有合约
npm run clean                # 清理编译文件

# 部署
npm run deploy:nile          # 部署到 Nile 测试网
npm run deploy:shasta        # 部署到 Shasta 测试网
npm run deploy:prod          # 部署到主网

# 升级
npm run upgrade:nile         # 升级 Nile 测试网合约
npm run upgrade:shasta       # 升级 Shasta 测试网合约
node scripts/upgrade.js      # 自定义升级

# 验证
npm run flatten              # 扁平化单个合约
npm run flatten:oz           # 扁平化 OpenZeppelin 合约
npm run flatten:custom       # 扁平化自定义代理
npm run flatten:all          # 扁平化所有合约

# 测试
npm test                     # 运行测试（如果有）
```

## 📚 文档

详细文档请查看：

- [部署指南](./DEPLOYMENT_GUIDE_V3.md) - 完整的部署步骤和说明
- [安全审计](./SECURITY_AUDIT_CUSTOM_CONTRACTS.md) - 安全分析和审计报告
- [代理说明](./CUSTOM_TRANSPARENT_PROXY.md) - CustomTransparentProxy 详细说明
- [迁移总结](./MIGRATION_SUMMARY.md) - 从旧版本迁移的记录
- [检查清单](./CHECKLIST.md) - 部署和测试检查清单

## 🆘 常见问题

### Q: 部署后如何查看合约地址？

A: 查看 `deployments/<network>.json` 文件：
```javascript
const deployment = require('./deployments/nile.json');
console.log('Proxy:', deployment.proxy);              // 主合约地址
console.log('ProxyAdmin:', deployment.proxyAdmin);    // 升级管理器
console.log('Implementation:', deployment.implementation); // 实现合约
```

### Q: 升级后数据会丢失吗？

A: **不会**！升级只改变合约逻辑，所有数据（余额、owner、状态等）完全保留。

### Q: 为什么有两个地址（Proxy 和 Implementation）？

A:
- **Proxy** - 主合约地址，永久不变，用户使用这个地址
- **Implementation** - 逻辑实现，可以升级，不要直接使用

### Q: 如何测试透明代理是否正常工作？

A: 检查以下几点：
1. 从普通账户调用 `name()` - 应该成功
2. SafeProxyAdmin 有完整的字节码（不是空合约）
3. 可以通过 SafeProxyAdmin 升级合约

### Q: 部署失败怎么办？

A: 检查：
1. `.env` 文件配置是否正确
2. 账户是否有足够的 TRX
3. 网络连接是否正常
4. 查看具体错误信息

## 🌐 测试网络

### Nile 测试网

- 节点：https://nile.trongrid.io
- 浏览器：https://nile.tronscan.org
- 水龙头：https://nileex.io/join/getJoinPage

### Shasta 测试网

- 节点：https://api.shasta.trongrid.io
- 浏览器：https://shasta.tronscan.org
- 水龙头：https://www.trongrid.io/shasta

## 📊 技术规格

- **Solidity 版本**: ^0.8.22
- **OpenZeppelin 版本**: v5.4.0
- **TronBox 版本**: ^4.0.2
- **TronWeb 版本**: ^6.0.4
- **优化**: 200 runs
- **许可证**: MIT

## 🎯 版本历史

### v3.0.0 (当前版本)
- ✅ 基于 OpenZeppelin v5.4.0
- ✅ 完整的透明代理模式
- ✅ 安全的 SafeProxyAdmin
- ✅ Tron 兼容的 CustomTransparentProxy
- ✅ 移除所有安全漏洞

### v2.x (已废弃)
- ⚠️ 使用 ERC1967Proxy + 手动 ProxyAdmin
- ⚠️ 部分安全问题

### v1.x (已废弃)
- ❌ 不安全的自定义实现
- ❌ 存在严重安全漏洞
- ❌ 不建议使用

## 📄 许可证

MIT License

## 📞 支持

如有问题，请：
1. 查看[文档](./DEPLOYMENT_GUIDE_V3.md)
2. 检查[常见问题](#-常见问题)
3. 提交 GitHub Issue

---

**版本**: v3.0.0
**最后更新**: 2025-11-29
**状态**: ✅ 生产就绪

🚀 **祝您使用愉快！**
