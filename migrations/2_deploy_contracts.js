require('dotenv').config();
const ProxyAdmin = artifacts.require("ProxyAdmin");
const TransparentUpgradeableProxy = artifacts.require("TransparentUpgradeableProxy");
const Stablecoin = artifacts.require("Stablecoin");

const tronboxConfig = require('../tronbox.js');

// 1) Import TronWeb locally (not from a global TronBox variable).
const { TronWeb } = require("tronweb");

module.exports = async function (deployer, network, accounts) {
  // --------------------------------------------------------------------------
  // A) Create a local TronWeb instance using the same private key as your TronBox config.
  //    For demonstration, we hardcode it here. 
  //    In production or CI, you can read from an env var: process.env.PRIVATE_KEY
  // --------------------------------------------------------------------------
  console.log("Network:", network);
  const localTronWeb = new TronWeb({
    fullHost: tronboxConfig.networks[network].fullHost,
    privateKey: tronboxConfig.networks[network].privateKey,
  });
  const deployerBase58 = localTronWeb.address.fromPrivateKey(tronboxConfig.networks[network].privateKey);
  console.log("Deployer base58 address:", deployerBase58);

  // --------------------------------------------------------------------------
  // B) Deploy the ProxyAdmin
  // --------------------------------------------------------------------------
  await deployer.deploy(ProxyAdmin);
  const proxyAdmin = await ProxyAdmin.deployed();
  const proxyAdminBase58 = localTronWeb.address.fromHex(proxyAdmin.address);
  console.log("ProxyAdmin deployed at:", proxyAdminBase58);

  // --------------------------------------------------------------------------
  // C) Deploy ImplementationV1
  // --------------------------------------------------------------------------
  await deployer.deploy(Stablecoin);
  const implV1 = await Stablecoin.deployed();
  const implBase58 = localTronWeb.address.fromHex(implV1.address);
  console.log("ImplementationV1 deployed at:", implBase58);


  // --------------------------------------------------------------------------
  // D) Deploy the TransparentUpgradeableProxy
  // --------------------------------------------------------------------------
  await deployer.deploy(
    TransparentUpgradeableProxy,
    implV1.address,     // _logic
    proxyAdmin.address, // admin
    "0x"                // no initialization data
  );
  const proxy = await TransparentUpgradeableProxy.deployed();
  const proxyBase58 = localTronWeb.address.fromHex(proxy.address);
  console.log("TransparentUpgradeableProxy deployed at:", proxyBase58);

  // --------------------------------------------------------------------------
  // E) Initialize Stablecoin (via proxy)
  //    Stablecoin.initialize(string name, string symbol, address owner)
  //    Note: ERC20Permit has been removed for Tron compatibility
  // --------------------------------------------------------------------------
  const proxiedV1 = await Stablecoin.at(proxy.address);
  await proxiedV1.initialize(
    "X Coin",       // name - Update with your token name
    "X",            // symbol - Update with your token symbol
    deployerBase58  // initial owner
  );
  console.log("Initialized Stablecoin via proxy. Owner set to:", deployerBase58);

  // Optional: Set autoMintMaxLimit if needed
  // await proxiedV1.setAutoMintMaxLimit(web3.utils.toSun(1000000)); // 1M tokens
  // console.log("Set autoMintMaxLimit to 1M tokens");

  // --------------------------------------------------------------------------
  // F) Save deployment addresses
  // --------------------------------------------------------------------------
  const { saveDeployment } = require('../scripts/save-deployment.js');

  const deploymentFile = saveDeployment(network, {
    proxyAdmin: proxyAdminBase58,
    implementation: implBase58,
    proxy: proxyBase58,
    deployer: deployerBase58
  });

  console.log('\n✅ Deployment completed!');
  console.log('\n📝 Deployment Summary:');
  console.log(`   ProxyAdmin: ${proxyAdminBase58}`);
  console.log(`   Implementation: ${implBase58}`);
  console.log(`   Proxy: ${proxyBase58}`);
  console.log('\n📝 Next steps:');
  console.log('1. Verify contracts on TronScan:');
  console.log(`   npm run verify ${network}`);
  console.log('');
  console.log('2. Or verify manually:');
  console.log(`   node scripts/verify.js ${network} ${proxyAdminBase58} ProxyAdmin`);
  console.log(`   node scripts/verify.js ${network} ${implBase58} Stablecoin`);
  console.log(`   node scripts/verify.js ${network} ${proxyBase58} TransparentUpgradeableProxy`);

  // G) Deploy ImplementationV2 --> Uncomment when a new implementation is needed
  // --------------------------------------------------------------------------
  //await deployer.deploy(ImplementationV2);
  //const implV2 = await ImplementationV2.deployed();
  //console.log("ImplementationV2 deployed at:", implV2.address);

  // --------------------------------------------------------------------------
  // G) (Optional) Immediately upgrade to V2 --> Uncomment when a new implementation is needed
  // --------------------------------------------------------------------------
  //await proxyAdmin.upgrade(proxy.address, implV2.address);
  //console.log("Proxy upgraded to V2");
};