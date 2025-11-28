/**
 * Get Constructor Arguments for TransparentUpgradeableProxy
 *
 * This script generates ABI-encoded constructor arguments
 * needed for verifying the proxy contract on TronScan.
 */

const TronWeb = require('tronweb');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function getConstructorArgs(network) {
  console.log(`\n🔍 Getting Constructor Arguments for ${network}...\n`);

  // Load deployment file
  const deploymentFile = path.join(__dirname, `../deployments/${network}.json`);

  if (!fs.existsSync(deploymentFile)) {
    console.error(`❌ Deployment file not found: ${deploymentFile}`);
    console.log(`\n💡 Deploy first: npm run deploy:${network}\n`);
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile));

  // Load tronbox config
  const tronboxConfig = require('../tronbox.js');

  // Create TronWeb instance - use default export
  const tronWeb = new TronWeb.TronWeb({
    fullHost: tronboxConfig.networks[network].fullHost
  });

  console.log('📁 Deployment Info:');
  console.log(`   ProxyAdmin: ${deployment.proxyAdmin}`);
  console.log(`   Implementation: ${deployment.implementation}`);
  console.log(`   Proxy: ${deployment.proxy}`);
  console.log('');

  // Constructor arguments for TransparentUpgradeableProxy
  // constructor(address _logic, address admin_, bytes memory _data)
  const types = ['address', 'address', 'bytes'];
  const values = [
    deployment.implementation,  // _logic (Stablecoin implementation)
    deployment.proxyAdmin,      // admin_ (ProxyAdmin contract)
    '0x'                        // _data (empty, initialization is done separately)
  ];

  console.log('📋 TransparentUpgradeableProxy Constructor:\n');
  console.log('   Function: constructor(address _logic, address admin_, bytes memory _data)');
  console.log('');
  console.log('   Types:', JSON.stringify(types));
  console.log('   Values:');
  console.log(`     _logic (implementation): ${values[0]}`);
  console.log(`     admin_ (proxyAdmin):     ${values[1]}`);
  console.log(`     _data (initData):        ${values[2]}`);
  console.log('');

  try {
    // Encode parameters
    const encoded = tronWeb.utils.abi.encodeParams(types, values);

    console.log('✅ Encoded Constructor Arguments:\n');
    console.log(encoded);
    console.log('');
    console.log('📝 How to use:');
    console.log('1. Copy the encoded string above');
    console.log('2. Paste into TronScan verification form');
    console.log('   Field: "Constructor Arguments (ABI-encoded)"');
    console.log('');

    // Save to file
    const outputFile = path.join(__dirname, `../verify-flattened/constructor-args-${network}.txt`);
    fs.writeFileSync(outputFile, encoded);
    console.log(`💾 Saved to: ${outputFile}\n`);

  } catch (error) {
    console.error('❌ Error encoding parameters:', error.message);
    console.error(error.stack);
  }
}

// Main
const network = process.argv[2] || 'nile';

if (!['nile', 'shasta', 'mainnet'].includes(network)) {
  console.error('Usage: node scripts/get-constructor-args.js <network>');
  console.error('Networks: nile, shasta, mainnet');
  process.exit(1);
}

getConstructorArgs(network).catch(console.error);
