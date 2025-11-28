# 🔍 Tron 合约验证指南

## ⚠️ 重要更新

**TronScan 不提供公开的验证 API**，所有合约验证必须通过 Web 界面手动完成。

我们的验证脚本已更新为**验证助手**，它会：
- ✅ 生成详细的验证步骤指南
- ✅ 提供 TronScan 验证页面链接
- ✅ 自动提取编译器配置
- ✅ 保存合约源码供扁平化

---

## 🚀 快速验证流程

### 1. 部署合约

```bash
npm run deploy:nile
```

### 2. 生成验证指南

```bash
npm run verify:nile
```

**输出示例**：
```
╔═══════════════════════════════════════════════════════════════════╗
║        Tron Contract Verification Helper                          ║
║        Manual verification guide generator                        ║
╚═══════════════════════════════════════════════════════════════════╝

🔍 Generating verification guides for nile deployment...

======================================================================
📋 Contract Verification Guide - ProxyAdmin
======================================================================

🌐 Network: nile
📍 Contract Address: TXabc123...
📝 Contract Name: ProxyAdmin

──────────────────────────────────────────────────────────────────────
STEP 1: Open TronScan Verification Page
──────────────────────────────────────────────────────────────────────

🔗 URL: https://nile.tronscan.org/#/contract/TXabc123.../code

1. Visit the URL above
2. Click "Verify and Publish" button

──────────────────────────────────────────────────────────────────────
STEP 2: Fill in Contract Information
──────────────────────────────────────────────────────────────────────

Contract Name:
  ProxyAdmin

Compiler Version:
  v0.8.25+commit.xxxxxxxx (select from dropdown)

Optimization:
  Yes

Optimization Runs:
  200

EVM Version:
  default (recommended for Tron)

License Type:
  3 (MIT License)

──────────────────────────────────────────────────────────────────────
STEP 3: Prepare Source Code
──────────────────────────────────────────────────────────────────────

✅ Contract source code saved to:
   verify-temp/ProxyAdmin_flattened.sol

⚠️  IMPORTANT: This file contains imports that need to be flattened!

Option 1: Use Remix IDE Flattener
  1. Open Remix: https://remix.ethereum.org/
  2. Upload your contract file
  3. Right-click on file → "Flatten"
  4. Copy the flattened code

Option 2: Copy source code manually
  Copy the content of: verify-temp/ProxyAdmin_flattened.sol

──────────────────────────────────────────────────────────────────────
STEP 4: Submit Verification
──────────────────────────────────────────────────────────────────────

1. Paste the flattened source code into TronScan
2. Fill in Constructor Arguments (if any)
3. Click "Verify and Publish"
4. Wait for verification to complete

======================================================================
```

### 3. 在 TronScan 手动验证

按照生成的指南，在 TronScan Web 界面完成验证。

---

## 📋 详细使用说明

### 命令选项

```bash
# 1. 为整个部署生成验证指南（推荐）
npm run verify:nile
npm run verify:shasta
npm run verify:prod

# 2. 为单个合约生成指南
node scripts/verify.js nile <address> <contract-name>
node scripts/verify.js nile TXabc123... Stablecoin

# 3. 仅生成扁平化源码
node scripts/verify.js flatten Stablecoin
node scripts/verify.js flatten ProxyAdmin
```

### 验证顺序

**建议按此顺序验证**，避免依赖问题：
1. ProxyAdmin
2. Stablecoin (Implementation)
3. TransparentUpgradeableProxy

---

## 🛠️ 使用 Remix 扁平化源码

### 步骤

1. **打开 Remix IDE**
   ```
   https://remix.ethereum.org/
   ```

2. **创建新工作区**
   - 点击 "File Explorer"
   - 创建新文件夹

3. **上传合约文件**
   - 上传 `contracts/` 文件夹
   - 上传需要的 OpenZeppelin 依赖

4. **扁平化合约**
   - 右键点击合约文件（如 `Stablecoin.sol`）
   - 选择 "Flatten"
   - 复制生成的扁平化代码

5. **提交到 TronScan**
   - 打开验证页面
   - 粘贴扁平化代码
   - 填写其他信息
   - 提交验证

---

## 📝 验证信息速查表

### 编译器配置

| 设置项 | 值 |
|--------|-----|
| Compiler Version | `v0.8.25+commit.xxxxxxxx` |
| Optimization | `Yes` |
| Optimization Runs | `200` |
| EVM Version | `default` |
| License Type | `3` (MIT) |

### Constructor Arguments

| 合约 | 是否需要参数 | 说明 |
|------|-------------|------|
| ProxyAdmin | ❌ 否 | 使用 msg.sender |
| Stablecoin | ❌ 否 | 使用 initializer |
| TransparentUpgradeableProxy | ✅ 是 | 需要 ABI 编码的参数 |

### Proxy Constructor Arguments

```javascript
// 示例：获取 Proxy 的 Constructor Arguments
const TronWeb = require('tronweb');
const tronWeb = new TronWeb({fullHost: 'https://nile.trongrid.io'});

const implementationAddress = 'TYour_Implementation_Address';
const adminAddress = 'TYour_ProxyAdmin_Address';
const data = '0x'; // 初始化数据（通常为空）

const params = tronWeb.utils.abi.encodeParams(
  ['address', 'address', 'bytes'],
  [implementationAddress, adminAddress, data]
);

console.log('Constructor Arguments:', params);
```

---

## ✅ 验证成功标志

验证成功后，在 TronScan 你会看到：

1. ✅ 绿色 "Verified" 标签
2. ✅ "Contract" 标签页显示完整源代码
3. ✅ "Read Contract" 可以查询合约状态
4. ✅ "Write Contract" 可以调用合约函数
5. ✅ 代码可以被搜索和浏览

---

## 🐛 常见问题

### 1. 编译失败

**错误**: Compilation error

**解决**:
- 检查编译器版本是否完全匹配
- 确认优化设置（Yes, 200 runs）
- 验证 Solidity 版本号

### 2. Bytecode 不匹配

**错误**: Bytecode doesn't match

**解决**:
- 确保源码已完全扁平化（所有 import 已展开）
- 移除所有 `import` 语句
- 保持 SPDX-License-Identifier

### 3. Import 无法解析

**错误**: Import not found

**解决**:
- 使用 Remix Flattener 自动处理所有 import
- 或手动复制所有依赖合约的内容

### 4. Constructor Arguments 错误

**错误**: Invalid constructor arguments

**解决**:
- 只有 TransparentUpgradeableProxy 需要参数
- 使用 TronWeb 编码参数（见上方示例）
- 参数格式：ABI 编码的 hex 字符串

---

## 📚 详细文档

- **[MANUAL_VERIFICATION.md](./MANUAL_VERIFICATION.md)** - 完整的手动验证教程
- **[QUICK_START.md](./QUICK_START.md)** - 快速开始指南
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - 部署检查清单

---

## 🔗 有用链接

| 资源 | 链接 |
|------|------|
| Remix IDE | https://remix.ethereum.org/ |
| TronScan Nile | https://nile.tronscan.org/ |
| TronScan Mainnet | https://tronscan.org/ |
| Tron 开发者文档 | https://developers.tron.network/ |

---

## 💡 最佳实践

1. **测试网先验证**
   - 在 Nile 或 Shasta 先练习验证流程
   - 熟悉后再验证主网合约

2. **保存扁平化源码**
   - 验证成功后保存扁平化版本
   - 便于将来合约升级时对比

3. **记录验证信息**
   - 保存 TronScan 验证链接
   - 记录 Constructor Arguments
   - 备份编译器配置

4. **按顺序验证**
   - 先验证依赖合约（ProxyAdmin）
   - 再验证实现合约（Stablecoin）
   - 最后验证代理合约（Proxy）

---

## 🎯 验证检查清单

- [ ] 已部署合约到目标网络
- [ ] 已运行验证助手生成指南
- [ ] 已使用 Remix 扁平化源码
- [ ] ProxyAdmin 已验证 ✅
- [ ] Stablecoin 实现已验证 ✅
- [ ] TransparentUpgradeableProxy 已验证 ✅
- [ ] 所有合约显示绿色 "Verified" 标签
- [ ] 已测试 "Read Contract" 功能
- [ ] 已测试 "Write Contract" 功能
- [ ] 已保存所有验证链接

---

## 📞 获取帮助

如果遇到问题：

1. **查看详细教程**
   ```bash
   cat MANUAL_VERIFICATION.md
   ```

2. **重新生成验证指南**
   ```bash
   npm run verify:nile
   ```

3. **查看脚本帮助**
   ```bash
   node scripts/verify.js
   ```

4. **社区支持**
   - Tron Discord: https://discord.gg/tron
   - Tron Telegram: https://t.me/TronNetwork

---

**最后更新**: 2025-11-28
**版本**: v2.1.0 - Manual Verification Guide
