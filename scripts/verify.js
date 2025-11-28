/**
 * Tron Contract Verification Helper
 *
 * TronScan doesn't provide public API for contract verification.
 * This script helps you prepare verification information for manual submission.
 *
 * Usage: node scripts/verify.js <network> [contract-address] [contract-name]
 * Example: node scripts/verify.js nile TXabc123... Stablecoin
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

// TronScan URLs
const TRONSCAN_URLS = {
  mainnet: 'https://tronscan.org',
  nile: 'https://nile.tronscan.org',
  shasta: 'https://shasta.tronscan.org'
};

/**
 * Flatten contract source code (merge all imports)
 */
function flattenContract(contractName) {
  const { SolidityFlattener } = require('./flatten.js');

  const flattener = new SolidityFlattener();
  const flattenedCode = flattener.flatten(`${contractName}.sol`);

  return flattenedCode;
}

/**
 * Get compiler settings from tronbox.js
 */
function getCompilerSettings() {
  const tronboxConfig = require('../tronbox.js');
  return {
    version: tronboxConfig.compilers.solc.version,
    optimizer: tronboxConfig.compilers.solc.settings.optimizer
  };
}

/**
 * Generate verification guide for a contract
 */
function generateVerificationGuide(network, contractAddress, contractName) {
  const baseUrl = TRONSCAN_URLS[network];
  const compiler = getCompilerSettings();

  console.log(`\n${'='.repeat(70)}`);
  console.log(`📋 Contract Verification Guide - ${contractName}`);
  console.log(`${'='.repeat(70)}\n`);

  console.log(`🌐 Network: ${network}`);
  console.log(`📍 Contract Address: ${contractAddress}`);
  console.log(`📝 Contract Name: ${contractName}\n`);

  console.log(`${'─'.repeat(70)}`);
  console.log(`STEP 1: Open TronScan Verification Page`);
  console.log(`${'─'.repeat(70)}`);
  console.log(`\n🔗 URL: ${baseUrl}/#/contract/${contractAddress}/code\n`);
  console.log(`1. Visit the URL above`);
  console.log(`2. Click "Verify and Publish" button\n`);

  console.log(`${'─'.repeat(70)}`);
  console.log(`STEP 2: Fill in Contract Information`);
  console.log(`${'─'.repeat(70)}\n`);

  console.log(`Contract Name:`);
  console.log(`  ${contractName}\n`);

  console.log(`Compiler Version:`);
  console.log(`  v${compiler.version}+commit.xxxxxxxx (select from dropdown)\n`);

  console.log(`Optimization:`);
  console.log(`  ${compiler.optimizer.enabled ? 'Yes' : 'No'}\n`);

  if (compiler.optimizer.enabled) {
    console.log(`Optimization Runs:`);
    console.log(`  ${compiler.optimizer.runs}\n`);
  }

  console.log(`EVM Version:`);
  console.log(`  default (recommended for Tron)\n`);

  console.log(`License Type:`);
  console.log(`  3 (MIT License)\n`);

  console.log(`${'─'.repeat(70)}`);
  console.log(`STEP 3: Prepare Source Code`);
  console.log(`${'─'.repeat(70)}\n`);

  // Save flattened source to a file
  const verifyDir = path.join(__dirname, '../verify-flattened');

  if (!fs.existsSync(verifyDir)) {
    fs.mkdirSync(verifyDir, { recursive: true });
  }

  const outputFile = path.join(verifyDir, `${contractName}_flat.sol`);

  try {
    const source = flattenContract(contractName);
    fs.writeFileSync(outputFile, source);

    console.log(`✅ Flattened contract source code saved to:`);
    console.log(`   ${outputFile}\n`);
    console.log(`📋 All imports have been resolved and merged!`);
    console.log(`\nHow to use:`);
    console.log(`  1. Open the file and copy its content`);
    console.log(`  2. Paste into TronScan verification form`);
    console.log(`\nQuick copy commands:`);
    console.log(`  macOS:   pbcopy < ${outputFile}`);
    console.log(`  Linux:   cat ${outputFile} | xclip -selection clipboard`);
    console.log(`  Windows: type ${outputFile} | clip\n`);

  } catch (error) {
    console.error(`❌ Error reading contract: ${error.message}\n`);
  }

  console.log(`${'─'.repeat(70)}`);
  console.log(`STEP 4: Submit Verification`);
  console.log(`${'─'.repeat(70)}\n`);
  console.log(`1. Paste the flattened source code into TronScan`);
  console.log(`2. Fill in Constructor Arguments (if any)`);
  console.log(`3. Click "Verify and Publish"`);
  console.log(`4. Wait for verification to complete\n`);

  console.log(`${'─'.repeat(70)}`);
  console.log(`Additional Notes`);
  console.log(`${'─'.repeat(70)}\n`);

  if (contractName === 'Stablecoin') {
    console.log(`⚠️  Stablecoin is deployed behind a proxy!`);
    console.log(`   You need to verify the implementation contract, not the proxy.\n`);
  }

  if (contractName === 'TransparentUpgradeableProxy') {
    console.log(`ℹ️  Constructor Arguments for Proxy:`);
    console.log(`   You'll need:`);
    console.log(`   - Implementation address`);
    console.log(`   - Admin (ProxyAdmin) address`);
    console.log(`   - Initialization data (usually "0x")\n`);
  }

  console.log(`${'='.repeat(70)}\n`);
}

/**
 * Verify entire deployment from JSON file
 */
function verifyDeployment(network) {
  console.log(`\n🔍 Generating verification guides for ${network} deployment...\n`);

  const deploymentFile = path.join(__dirname, `../deployments/${network}.json`);

  if (!fs.existsSync(deploymentFile)) {
    console.error(`❌ Deployment file not found: ${deploymentFile}`);
    console.log(`\n💡 Deploy first using: npm run deploy:${network}\n`);
    return;
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));

  console.log(`📁 Deployment file: ${deploymentFile}`);
  console.log(`📅 Deployed on: ${deployment.date}\n`);

  // Verify each contract
  const contracts = [
    { name: 'ProxyAdmin', address: deployment.proxyAdmin },
    { name: 'Stablecoin', address: deployment.implementation },
    { name: 'TransparentUpgradeableProxy', address: deployment.proxy }
  ];

  for (const contract of contracts) {
    if (contract.address) {
      generateVerificationGuide(network, contract.address, contract.name);
    }
  }

  // Generate summary
  console.log(`\n${'='.repeat(70)}`);
  console.log(`📊 VERIFICATION SUMMARY`);
  console.log(`${'='.repeat(70)}\n`);
  console.log(`Network: ${network}`);
  console.log(`Contracts to verify:\n`);

  contracts.forEach((c, i) => {
    if (c.address) {
      console.log(`${i + 1}. ${c.name}`);
      console.log(`   Address: ${c.address}`);
      console.log(`   URL: ${TRONSCAN_URLS[network]}/#/contract/${c.address}/code\n`);
    }
  });

  console.log(`💡 TIP: Verify contracts in this order to avoid dependency issues!\n`);
}

/**
 * Generate flattened source for manual verification
 */
function generateFlattenedSource(contractName) {
  console.log(`\n📝 Flattening ${contractName}...\n`);

  const verifyDir = path.join(__dirname, '../verify-flattened');
  if (!fs.existsSync(verifyDir)) {
    fs.mkdirSync(verifyDir, { recursive: true });
  }

  const outputFile = path.join(verifyDir, `${contractName}_flat.sol`);

  try {
    const source = flattenContract(contractName);
    fs.writeFileSync(outputFile, source);

    console.log(`✅ Flattened source code saved to: ${outputFile}`);
    console.log(`📋 File size: ${(source.length / 1024).toFixed(2)} KB`);
    console.log(`📋 Lines: ${source.split('\n').length}`);
    console.log(`\n📝 Next steps:`);
    console.log(`1. Copy the flattened file content`);
    console.log(`2. Paste into TronScan verification form`);
    console.log(`\nQuick copy:`);
    console.log(`  pbcopy < ${outputFile}  # macOS`);
    console.log(`  cat ${outputFile} | xclip -selection clipboard  # Linux`);
    console.log(`  type ${outputFile} | clip  # Windows\n`);

  } catch (error) {
    console.error(`❌ Error: ${error.message}\n`);
    if (error.stack) {
      console.error(error.stack);
    }
  }
}

// Main execution
function main() {
  const args = process.argv.slice(2);

  console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║        Tron Contract Verification Helper                          ║
║        Manual verification guide generator                        ║
╚═══════════════════════════════════════════════════════════════════╝
  `);

  if (args.length === 0) {
    console.log(`Usage:`);
    console.log(`  1. Generate guides for entire deployment:`);
    console.log(`     node scripts/verify.js <network>`);
    console.log(`     Example: node scripts/verify.js nile\n`);
    console.log(`  2. Generate guide for single contract:`);
    console.log(`     node scripts/verify.js <network> <address> <contract-name>`);
    console.log(`     Example: node scripts/verify.js nile TXabc123... Stablecoin\n`);
    console.log(`  3. Generate flattened source only:`);
    console.log(`     node scripts/verify.js flatten <contract-name>`);
    console.log(`     Example: node scripts/verify.js flatten Stablecoin\n`);
    console.log(`Networks: mainnet, nile, shasta\n`);
    process.exit(0);
  }

  if (args[0] === 'flatten') {
    if (args.length < 2) {
      console.error('❌ Contract name required\n');
      process.exit(1);
    }
    generateFlattenedSource(args[1]);
  } else if (args.length === 1) {
    // Verify entire deployment
    verifyDeployment(args[0]);
  } else if (args.length === 3) {
    // Verify single contract
    const [network, address, contractName] = args;
    generateVerificationGuide(network, address, contractName);
  } else {
    console.error('❌ Invalid arguments. Run without arguments for help.\n');
    process.exit(1);
  }
}

main();
