#!/bin/bash

echo "🔄 Flattening all contracts..."
echo ""

# Create output directory
mkdir -p verify-flattened

# ProxyAdmin
echo "1️⃣ Flattening ProxyAdmin..."
cat > verify-flattened/ProxyAdmin_flat.sol << 'EOF'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

EOF
npx truffle-flattener contracts/ProxyAdmin.sol | grep -v "SPDX-License-Identifier" | sed '/^pragma solidity/d' >> verify-flattened/ProxyAdmin_flat.sol
echo "   ✅ ProxyAdmin done ($(wc -l < verify-flattened/ProxyAdmin_flat.sol) lines)"

# Stablecoin (using custom script)
echo "2️⃣ Flattening Stablecoin..."
node scripts/flatten.js Stablecoin > /dev/null 2>&1
echo "   ✅ Stablecoin done ($(wc -l < verify-flattened/Stablecoin_flat.sol) lines)"

# TransparentUpgradeableProxy
echo "3️⃣ Flattening TransparentUpgradeableProxy..."
cat > verify-flattened/TransparentUpgradeableProxy_flat.sol << 'EOF'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

EOF
npx truffle-flattener contracts/TransparentUpgradeableProxy.sol | grep -v "SPDX-License-Identifier" | sed '/^pragma solidity/d' >> verify-flattened/TransparentUpgradeableProxy_flat.sol
echo "   ✅ TransparentUpgradeableProxy done ($(wc -l < verify-flattened/TransparentUpgradeableProxy_flat.sol) lines)"

echo ""
echo "✅ All contracts flattened successfully!"
echo ""
echo "📁 Generated files:"
ls -lh verify-flattened/*.sol
echo ""
echo "🔍 SPDX verification:"
for file in verify-flattened/*.sol; do
    count=$(grep -c "SPDX-License-Identifier" "$file")
    echo "   $(basename $file): $count SPDX license"
done
