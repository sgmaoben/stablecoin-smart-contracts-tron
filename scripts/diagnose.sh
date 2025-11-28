#!/bin/bash

echo "🔍 TronScan Verification Diagnostics"
echo "===================================="
echo ""

# 1. Compiler Version
echo "1️⃣  Compiler Version:"
echo "   From tronbox.js:"
grep "version:" tronbox.js | head -1 | sed 's/^[ \t]*/   /'

if [ -f "build/contracts/ProxyAdmin.json" ]; then
  echo "   From compiled contract:"
  cat build/contracts/ProxyAdmin.json | grep -o '"version":"[^"]*"' | head -1 | sed 's/^/   /'
else
  echo "   ⚠️  No compiled contracts found. Run: npm run compile"
fi

echo ""

# 2. Optimization Settings
echo "2️⃣  Optimization Settings:"
grep -A 3 "optimizer:" tronbox.js | sed 's/^/   /'

echo ""

# 3. Deployment Addresses
echo "3️⃣  Deployment Addresses:"
if [ -f "deployments/nile.json" ]; then
  cat deployments/nile.json | sed 's/^/   /'
else
  echo "   ⚠️  No deployment file found (deployments/nile.json)"
  echo "   Run: npm run deploy:nile"
fi

echo ""

# 4. Flattened Files
echo "4️⃣  Flattened Files:"
if [ -d "verify-flattened" ]; then
  ls -lh verify-flattened/*.sol 2>/dev/null | awk '{print "   " $9 " (" $5 ")"}' || echo "   No .sol files found"
else
  echo "   ⚠️  Directory not found: verify-flattened/"
  echo "   Run: npm run flatten:all"
fi

echo ""

# 5. Contract Names
echo "5️⃣  Contract Names in Flattened Files:"
if [ -d "verify-flattened" ]; then
  for file in verify-flattened/*.sol; do
    if [ -f "$file" ]; then
      echo "   $(basename $file):"
      grep "^contract\|^abstract contract" "$file" | sed 's/^/      /'
    fi
  done
else
  echo "   ⚠️  No flattened files"
fi

echo ""

# 6. TronScan URLs
echo "6️⃣  TronScan Verification URLs:"
if [ -f "deployments/nile.json" ]; then
  PROXY_ADMIN=$(cat deployments/nile.json | grep -o '"proxyAdmin": "[^"]*"' | cut -d'"' -f4)
  IMPLEMENTATION=$(cat deployments/nile.json | grep -o '"implementation": "[^"]*"' | cut -d'"' -f4)
  PROXY=$(cat deployments/nile.json | grep -o '"proxy": "[^"]*"' | cut -d'"' -f4)

  echo "   ProxyAdmin:"
  echo "   https://nile.tronscan.org/#/contract/$PROXY_ADMIN/code"
  echo ""
  echo "   Stablecoin Implementation:"
  echo "   https://nile.tronscan.org/#/contract/$IMPLEMENTATION/code"
  echo ""
  echo "   TransparentUpgradeableProxy:"
  echo "   https://nile.tronscan.org/#/contract/$PROXY/code"
fi

echo ""

# 7. Quick Verification Guide
echo "7️⃣  Quick Verification Checklist:"
echo "   □ Compiler: v0.8.25+commit.xxxxxxxx"
echo "   □ Optimization: Yes, 200 runs"
echo "   □ EVM Version: default"
echo "   □ License: MIT (3)"
echo "   □ Contract Name: ProxyAdmin / Stablecoin / TransparentUpgradeableProxy"
echo "   □ Source Code: From verify-flattened/"
echo "   □ Constructor Args: Only for TransparentUpgradeableProxy"

echo ""
echo "✅ Diagnostics complete"
echo ""
echo "💡 Next steps:"
echo "   1. If no flattened files: npm run flatten:all"
echo "   2. If no deployment: npm run deploy:nile"
echo "   3. Get constructor args: node scripts/get-constructor-args.js nile"
echo "   4. Generate verification guide: npm run verify:nile"
echo ""
