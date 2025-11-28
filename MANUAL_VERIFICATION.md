# 📝 Tron 合约手动验证指南

TronScan **不提供公开的验证API**，所有合约验证必须通过Web界面手动完成。

---

## ⚠️ 重要说明

- ❌ TronScan 没有公开的 API 用于自动验证
- ✅ 必须通过 TronScan 网页界面手动提交
- ✅ 我们的脚本会生成验证所需的所有信息

---

## 🚀 快速开始

### 步骤 1：部署合约

```bash
npm run deploy:nile
```

### 步骤 2：生成验证指南

```bash
# 为整个部署生成验证指南
npm run verify:nile

# 或为单个合约生成指南
node scripts/verify.js nile <address> <contract-name>
```

脚本会输出详细的验证步骤，包括：
- ✅ TronScan 验证页面链接
- ✅ 编译器配置信息
- ✅ 合约源码文件路径
- ✅ 完整的验证步骤

---

## 📋 详细验证步骤

### 1. ProxyAdmin 合约

#### A. 访问验证页面

```
https://nile.tronscan.org/#/contract/<PROXY_ADMIN_ADDRESS>/code
```

点击 "Verify and Publish" 按钮

#### B. 填写信息

| 字段 | 值 |
|------|-----|
| Contract Name | `ProxyAdmin` |
| Compiler Version | `v0.8.25+commit.xxxxxxxx` |
| Optimization | `Yes` |
| Optimization Runs | `200` |
| EVM Version | `default` |
| License Type | `3` (MIT) |

#### C. 获取源码

**选项 1：使用 Remix Flattener（推荐）**

```bash
# 1. 生成源码文件
node scripts/verify.js flatten ProxyAdmin

# 2. 打开 Remix IDE
# https://remix.ethereum.org/

# 3. 上传 contracts/ProxyAdmin.sol 及相关依赖
# 4. 右键点击文件 → "Flatten"
# 5. 复制扁平化后的代码
```

**选项 2：手动合并**

复制 `contracts/ProxyAdmin.sol` 的内容，并手动展开所有 `import` 语句。

#### D. 提交验证

1. 将扁平化的源码粘贴到 TronScan
2. 不需要 Constructor Arguments
3. 点击 "Verify and Publish"
4. 等待验证完成（通常1-2分钟）

---

### 2. Stablecoin 实现合约

#### A. 访问验证页面

```
https://nile.tronscan.org/#/contract/<IMPLEMENTATION_ADDRESS>/code
```

⚠️ **注意**：验证的是实现合约地址，不是代理地址！

#### B. 填写信息

| 字段 | 值 |
|------|-----|
| Contract Name | `Stablecoin` |
| Compiler Version | `v0.8.25+commit.xxxxxxxx` |
| Optimization | `Yes` |
| Optimization Runs | `200` |
| EVM Version | `default` |
| License Type | `3` (MIT) |

#### C. 获取源码

```bash
node scripts/verify.js flatten Stablecoin
```

使用 Remix Flattener 扁平化以下文件：
- `contracts/Stablecoin.sol`
- `@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol`
- `@openzeppelin/contracts-upgradeable/access/Ownable2StepUpgradeable.sol`
- `@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20PausableUpgradeable.sol`

#### D. 提交验证

1. 粘贴扁平化源码
2. 不需要 Constructor Arguments（实现合约使用 initializer）
3. 点击 "Verify and Publish"

---

### 3. TransparentUpgradeableProxy 合约

#### A. 访问验证页面

```
https://nile.tronscan.org/#/contract/<PROXY_ADDRESS>/code
```

#### B. 填写信息

| 字段 | 值 |
|------|-----|
| Contract Name | `TransparentUpgradeableProxy` |
| Compiler Version | `v0.8.25+commit.xxxxxxxx` |
| Optimization | `Yes` |
| Optimization Runs | `200` |
| EVM Version | `default` |
| License Type | `3` (MIT) |

#### C. 获取源码

```bash
node scripts/verify.js flatten TransparentUpgradeableProxy
```

#### D. Constructor Arguments

**重要**：代理合约需要 Constructor Arguments！

格式：ABI 编码的参数（implementation, admin, data）

```javascript
// 获取编码后的参数
const TronWeb = require('tronweb');
const tronWeb = new TronWeb({fullHost: 'https://nile.trongrid.io'});

// 你的地址
const implementationAddress = 'TXxxx...'; // 实现合约地址
const adminAddress = 'TYxxx...';           // ProxyAdmin 地址
const data = '0x';                         // 初始化数据

// 编码
const params = tronWeb.utils.abi.encodeParams(
  ['address', 'address', 'bytes'],
  [implementationAddress, adminAddress, data]
);

console.log('Constructor Arguments:', params);
```

#### E. 提交验证

1. 粘贴扁平化源码
2. 填入 Constructor Arguments
3. 点击 "Verify and Publish"

---

## 🔧 使用 Remix IDE 扁平化

### 方法 1：在线 Remix

1. **访问 Remix**
   ```
   https://remix.ethereum.org/
   ```

2. **导入项目**
   - 创建新工作区
   - 上传 `contracts/` 文件夹
   - 上传 `node_modules/@openzeppelin/` 相关文件

3. **扁平化合约**
   - 右键点击合约文件
   - 选择 "Flatten"
   - 复制生成的代码

### 方法 2：使用 Hardhat Flatten

如果你有 Hardhat 项目：

```bash
npm install --save-dev hardhat
npx hardhat flatten contracts/Stablecoin.sol > Stablecoin_flat.sol
```

### 方法 3：使用在线工具

访问：
- https://github.com/poanetwork/solidity-flattener
- 或其他 Solidity Flattener 工具

---

## 📊 验证脚本使用

### 生成完整验证指南

```bash
# 为整个部署生成指南
npm run verify:nile

# 输出：
# - 每个合约的详细验证步骤
# - TronScan 验证页面链接
# - 编译器配置信息
# - 源码文件位置
# - Constructor Arguments（如需要）
```

### 单个合约验证指南

```bash
node scripts/verify.js nile <address> <contract-name>

# 示例
node scripts/verify.js nile TXabc123... Stablecoin
```

### 仅生成扁平化源码

```bash
node scripts/verify.js flatten Stablecoin
node scripts/verify.js flatten ProxyAdmin
node scripts/verify.js flatten TransparentUpgradeableProxy
```

---

## ✅ 验证成功标志

验证成功后，你会看到：

1. ✅ 绿色 "Verified" 标签
2. ✅ "Contract" 标签页显示源代码
3. ✅ "Read Contract" 可以查询状态
4. ✅ "Write Contract" 可以调用函数

---

## 🐛 常见问题

### 1. 编译错误

**问题**：Compilation error - Different compiler version

**解决**：
- 确认选择正确的编译器版本：`v0.8.25`
- 确保优化设置匹配：`Yes`, `200 runs`

### 2. Constructor Arguments 错误

**问题**：Invalid constructor arguments

**解决**：
- ProxyAdmin: 不需要参数
- Stablecoin 实现: 不需要参数（使用 initializer）
- Proxy: 需要编码的参数（implementation, admin, data）

### 3. 源码不匹配

**问题**：Bytecode doesn't match

**解决**：
1. 确保使用扁平化的源码（所有 import 已展开）
2. 移除所有 import 语句
3. 保留正确的 SPDX-License-Identifier

### 4. OpenZeppelin Import 问题

**解决方案**：
1. 使用 Remix Flattener 自动处理
2. 或手动复制所有 OpenZeppelin 合约内容
3. 确保保持正确的合约继承顺序

---

## 📝 验证检查清单

部署后逐项检查：

- [ ] 已运行 `npm run verify:nile` 生成验证指南
- [ ] 已使用 Remix 扁平化所有合约源码
- [ ] ProxyAdmin 已在 TronScan 验证
- [ ] Stablecoin 实现已验证
- [ ] TransparentUpgradeableProxy 已验证（含 Constructor Arguments）
- [ ] 所有合约显示绿色 "Verified" 标签
- [ ] 可以在 TronScan 读取合约状态
- [ ] 已保存所有 TronScan 验证链接

---

## 🔗 有用的链接

| 工具 | URL |
|------|-----|
| Remix IDE | https://remix.ethereum.org/ |
| TronScan Nile | https://nile.tronscan.org/ |
| TronScan Shasta | https://shasta.tronscan.org/ |
| TronScan Mainnet | https://tronscan.org/ |
| Solidity Flattener | https://github.com/poanetwork/solidity-flattener |

---

## 💡 专业提示

1. **按顺序验证**：先 ProxyAdmin，再 Implementation，最后 Proxy
2. **保存扁平化源码**：验证成功后保存一份，便于将来升级
3. **记录 Constructor Args**：Proxy 的参数要记录下来
4. **测试网先练习**：在 Nile 或 Shasta 先验证，熟悉流程后再操作主网

---

## 📞 获取帮助

如果遇到问题：

1. 运行脚本生成详细指南
   ```bash
   npm run verify:nile
   ```

2. 查看 TronScan 的验证教程
3. 检查 Remix IDE 的 Flattener 功能
4. 加入 Tron 社区寻求帮助

---

**最后更新**: 2025-11-28
**版本**: v2.1.0 - Manual Verification
