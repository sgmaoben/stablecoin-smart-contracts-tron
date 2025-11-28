# 🚀 部署前检查清单

## ⚠️ 在部署到主网前，请逐项确认以下内容！

### 📋 环境配置

- [ ] 已复制 `.env.example` 到 `.env`
- [ ] 已生成全新的私钥（不使用 git 历史中的私钥）
- [ ] 每个环境使用不同的私钥
- [ ] `.env` 文件不会被提交到 git（已在 .gitignore）
- [ ] 账户有足够的 TRX（建议至少 10000 TRX 用于部署）

### 🔧 配置检查

- [ ] `tronbox.js` 中的网络配置正确
- [ ] 编译器版本设置正确（0.8.25）
- [ ] 没有使用不兼容的 EVM 特性
- [ ] `migrations/2_deploy_contracts.js` 中的代币名称和符号已修改

### 🧪 测试验证

- [ ] 在本地环境成功编译：`tronbox compile`
- [ ] 在测试网（Nile/Shasta）成功部署
- [ ] 测试网上完成以下功能测试：
  - [ ] 初始化合约
  - [ ] Mint 代币
  - [ ] Transfer 代币
  - [ ] Freeze/Unfreeze 账户
  - [ ] Pause/Unpause 合约
  - [ ] AutoMint 功能
  - [ ] AutoBurn 功能
  - [ ] Ownership 转移
  - [ ] 合约升级（通过 ProxyAdmin）

### 🔐 安全审查

- [ ] 代码已通过安全审计（强烈推荐）
- [ ] 确认 owner 地址正确
- [ ] 确认 autoOwner 地址正确
- [ ] 设置合理的 autoMintMaxLimit
- [ ] 检查所有权限函数的访问控制
- [ ] 准备应急响应计划
- [ ] 考虑使用多签钱包管理 owner 权限

### 📝 部署参数

记录以下信息用于部署：

```
代币名称: _______________
代币符号: _______________
Owner 地址: _______________
AutoOwner 地址: _______________
AutoMintMaxLimit: _______________
部署网络: [ ] Nile  [ ] Shasta  [ ] Mainnet
部署日期: _______________
```

### 📤 部署步骤

1. **编译合约**
```bash
tronbox compile
```

2. **部署到测试网**
```bash
# Nile 测试网
tronbox migrate --network nile

# 或 Shasta 测试网
tronbox migrate --network shasta
```

3. **记录部署地址**
```
ProxyAdmin: _______________
Stablecoin 实现: _______________
TransparentProxy: _______________
代理合约（Stablecoin）: _______________
```

4. **验证部署**
```bash
# 使用 TronGrid API 或区块链浏览器验证
# Nile: https://nile.tronscan.org/
# Mainnet: https://tronscan.org/
```

### ✅ 部署后验证

- [ ] 在区块链浏览器查看合约
- [ ] 验证所有部署交易成功
- [ ] 测试基本功能（mint, transfer）
- [ ] 确认 owner 和 autoOwner 设置正确
- [ ] 检查事件日志是否正常
- [ ] 备份所有部署地址和私钥（安全存储）
- [ ] 更新项目文档

### 📊 监控和维护

部署后需要持续监控：

- [ ] 设置合约事件监听
- [ ] 监控异常交易
- [ ] 定期检查账户余额
- [ ] 准备升级方案
- [ ] 建立紧急联系机制

---

## 🆘 紧急情况处理

### 发现漏洞
1. 立即调用 `pause()` 暂停合约
2. 评估影响范围
3. 准备修复版本
4. 通过 ProxyAdmin 升级合约

### 私钥泄露
1. 立即停止使用泄露的私钥
2. 转移 owner 权限到新地址
3. 转移合约中的资产
4. 通知用户和合作方

### 升级合约
```javascript
// 1. 部署新实现
tronbox migrate --network <network>

// 2. 通过 ProxyAdmin 升级
const proxyAdmin = await tronWeb.contract().at('PROXY_ADMIN_ADDRESS');
await proxyAdmin.upgrade('PROXY_ADDRESS', 'NEW_IMPLEMENTATION').send();

// 3. 验证升级成功
const proxy = await tronWeb.contract().at('PROXY_ADDRESS');
const newImpl = await proxy.implementation().call();
console.log('New Implementation:', newImpl);
```

---

## 📞 联系和支持

- [Tron 开发者社区](https://discord.gg/tron)
- [Tron 文档](https://developers.tron.network/)
- [TronBox GitHub](https://github.com/tronprotocol/tronbox)

---

**重要提醒**: 主网部署是不可逆的操作，请务必在测试网充分测试后再进行！

**检查完成日期**: _______________
**检查人员签名**: _______________
