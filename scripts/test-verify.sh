#!/bin/bash

# Test verification script
# This helps you verify the verification script works before deployment

echo "🧪 Testing verification script..."
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi

echo "✓ Node.js is installed"

# Check if axios is installed
if ! npm list axios &> /dev/null; then
    echo "❌ axios is not installed"
    echo "Run: npm install"
    exit 1
fi

echo "✓ axios is installed"

# Check if scripts exist
if [ ! -f "scripts/verify.js" ]; then
    echo "❌ scripts/verify.js not found"
    exit 1
fi

echo "✓ verify.js exists"

# Show usage
echo ""
echo "✅ Verification script is ready!"
echo ""
echo "📝 Usage examples:"
echo ""
echo "  # Verify single contract:"
echo "  node scripts/verify.js nile TXabc123... Stablecoin"
echo ""
echo "  # Verify entire deployment:"
echo "  npm run verify:nile"
echo ""
echo "⚠️  Note: You need to deploy first before verifying!"
echo "    npm run deploy:nile"
