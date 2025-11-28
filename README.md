# X Coin - Tron Stablecoin Smart Contracts

Upgradeable ERC20 token on Tron with freeze capability and advanced features.

## ⚠️ Important: Tron Compatibility

This project has been optimized for **Tron Virtual Machine (TVM)** compatibility:
- ✅ Removed EIP-712 Permit (not supported on Tron)
- ✅ Fixed compiler settings for TVM
- ✅ Added comprehensive freeze controls
- ✅ Implements EIP-1967 Transparent Proxy pattern

## 🚀 Quick Start

### 1. Install Dependencies

```sh
npm install
```

### 2. Configure Environment

```sh
# Copy the example file
cp .env.example .env

# Edit .env and add your private keys
# ⚠️ NEVER use the private keys from git history!
```

### 3. Generate New Private Keys

```javascript
node -e "const TronWeb = require('tronweb'); const acc = TronWeb.utils.accounts.generateAccount(); console.log('Private:', acc.privateKey, '\nAddress:', acc.address.base58);"
```

### 4. Compile Contracts

```sh
tronbox compile
```

### 5. Deploy to Testnet

```sh
# Deploy to Nile testnet (get test TRX from https://nileex.io/join/getJoinPage)
npm run deploy:nile

# Or deploy to Shasta testnet
npm run deploy:shasta
```

### 6. Verify Contracts

```sh
# Automatically verify all deployed contracts
npm run verify:nile

# Or verify individual contract
node scripts/verify.js nile <address> <contract-name>
```

### 7. Deploy to Mainnet (⚠️ Use with Caution)

```sh
npm run deploy:prod
npm run verify:prod
```

## 📚 Documentation

- **[QUICK_START.md](./QUICK_START.md)** - 5-minute quick start guide
- **[VERIFICATION_GUIDE.md](./VERIFICATION_GUIDE.md)** - Detailed contract verification guide
- **[FIXES_AND_SECURITY.md](./FIXES_AND_SECURITY.md)** - Complete list of fixes and security guidelines
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist
- **[Tron Documentation](https://developers.tron.network/)** - Official Tron docs

## 🔑 Key Features

- ✅ **Upgradeable**: EIP-1967 Transparent Proxy pattern
- ✅ **Freeze Control**: Owner can freeze/unfreeze accounts
- ✅ **Dual Ownership**: Separate owner and autoOwner roles
- ✅ **Auto Mint/Burn**: Automated operations with nonce protection
- ✅ **Pausable**: Emergency stop mechanism
- ✅ **Two-Step Ownership**: Secure ownership transfer

## 📦 Contract Architecture

```
TransparentUpgradeableProxy
  ↓ (delegates to)
Stablecoin Implementation
  ├─ ERC20Upgradeable
  ├─ Ownable2StepUpgradeable
  └─ ERC20PausableUpgradeable
```

## 🛡️ Security Notes

**Read [FIXES_AND_SECURITY.md](./FIXES_AND_SECURITY.md) before deployment!**

1. **Private Keys**: Never commit real private keys to version control
2. **Testing**: Always test on testnet first (Nile or Shasta)
3. **Auditing**: Get contracts audited before mainnet deployment
4. **Multi-sig**: Consider using multi-sig wallet for owner role

## 🧪 Testing

```sh
tronbox test
```

## 📄 License

MIT
