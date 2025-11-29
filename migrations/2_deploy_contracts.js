const Stablecoin = artifacts.require("Stablecoin");
const ProxyAdmin = artifacts.require("ProxyAdmin");
const CustomTransparentProxy = artifacts.require("CustomTransparentProxy");

const fs = require('fs');
const path = require('path');
const TronWeb = require('tronweb').TronWeb || require('tronweb');

function saveDeployment(network, data) {
  const deploymentsDir = path.join(__dirname, '../deployments');

  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const filePath = path.join(deploymentsDir, `${network}.json`);

  const deploymentData = {
    ...data,
    network: network,
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleString()
  };

  fs.writeFileSync(filePath, JSON.stringify(deploymentData, null, 2));
  console.log(`\n💾 部署信息已保存: ${filePath}`);

  return filePath;
}

module.exports = async function (deployer, network, accounts) {
  console.log('\n🚀 安全的可升级 Stablecoin 部署流程...\n');
  console.log('=' .repeat(70));
  console.log('');

  try {
    // 创建 TronWeb 实例
    const tronboxConfig = require('../tronbox.js');
    const networkConfig = tronboxConfig.networks[network];

    if (!networkConfig) {
      throw new Error(`网络 ${network} 在 tronbox.js 中未找到`);
    }

    const localTronWeb = new TronWeb({
      fullHost: networkConfig.fullHost,
      privateKey: networkConfig.privateKey
    });

    // 获取部署者地址
    const deployerBase58 = accounts[0] && accounts[0].length >= 42
      ? localTronWeb.address.fromHex(accounts[0])
      : localTronWeb.address.fromPrivateKey(networkConfig.privateKey);

    console.log('📋 配置信息:');
    console.log(`   网络: ${network}`);
    console.log(`   部署者: ${deployerBase58}`);
    console.log('');

    // ========================================
    // 步骤 1: 部署 Stablecoin Implementation
    // ========================================
    console.log('1️⃣  部署 Stablecoin Implementation...');
    await deployer.deploy(Stablecoin);
    const implementation = await Stablecoin.deployed();
    const implBase58 = localTronWeb.address.fromHex(implementation.address);
    console.log(`   ✅ Implementation: ${implBase58}`);
    console.log('');

    // 等待确认
    await new Promise(resolve => setTimeout(resolve, 3000));

    // ========================================
    // 步骤 2: 部署 ProxyAdmin
    // ========================================
    console.log('2️⃣  部署 ProxyAdmin (OpenZeppelin 标准)...');

    await deployer.deploy(ProxyAdmin, deployerBase58);
    const proxyAdmin = await ProxyAdmin.deployed();
    const proxyAdminBase58 = localTronWeb.address.fromHex(proxyAdmin.address);

    console.log(`   ✅ ProxyAdmin: ${proxyAdminBase58}`);
    console.log('');

    // 等待确认
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 验证 ProxyAdmin
    console.log('   验证 ProxyAdmin...');
    try {
      const adminOwner = await proxyAdmin.owner();
      const adminOwnerBase58 = localTronWeb.address.fromHex(adminOwner);
      console.log(`   Owner: ${adminOwnerBase58}`);

      const version = await proxyAdmin.version();
      console.log(`   Version: ${version}`);
    } catch (error) {
      console.log('   ⚠️  无法验证 ProxyAdmin:', error.message);
    }
    console.log('');

    // ========================================
    // 步骤 3: 准备初始化数据
    // ========================================
    console.log('3️⃣  准备 Stablecoin 初始化数据...');

    const initializeSignature = 'initialize(string,string,address)';
    const functionSelector = localTronWeb.sha3(initializeSignature, false).slice(0, 8);

    const tokenName = "USD Stablecoin";
    const tokenSymbol = "USDS";

    const encodedParams = localTronWeb.utils.abi.encodeParams(
      ['string', 'string', 'address'],
      [tokenName, tokenSymbol, localTronWeb.address.toHex(deployerBase58)]
    );

    const initData = '0x' + functionSelector + encodedParams.replace('0x', '');

    console.log(`   Token Name: ${tokenName}`);
    console.log(`   Token Symbol: ${tokenSymbol}`);
    console.log(`   Initial Owner: ${deployerBase58}`);
    console.log('   ✅ 初始化数据已准备');
    console.log('');

    // ========================================
    // 步骤 4: 部署 CustomTransparentProxy
    // ========================================
    console.log('4️⃣  部署 CustomTransparentProxy...');

    await deployer.deploy(
      CustomTransparentProxy,
      implementation.address,    // _logic
      proxyAdmin.address,        // admin (预部署的 ProxyAdmin)
      initData                   // _data (初始化调用)
    );

    const proxy = await CustomTransparentProxy.deployed();
    const proxyBase58 = localTronWeb.address.fromHex(proxy.address);

    console.log(`   ✅ Proxy (Stablecoin): ${proxyBase58}`);
    console.log(`   Admin: ${proxyAdminBase58}`);
    console.log(`   Implementation: ${implBase58}`);
    console.log('');

    // 等待确认
    await new Promise(resolve => setTimeout(resolve, 3000));

    // ========================================
    // 步骤 5: 验证部署
    // ========================================
    console.log('5️⃣  验证 Stablecoin 部署...');

    const proxyAsStablecoin = await localTronWeb.contract(
      Stablecoin.abi,
      proxyBase58
    );

    try {
      const name = await proxyAsStablecoin.name().call();
      const symbol = await proxyAsStablecoin.symbol().call();
      const owner = await proxyAsStablecoin.owner().call();
      const ownerBase58 = localTronWeb.address.fromHex(owner);

      console.log(`   Name: ${name}`);
      console.log(`   Symbol: ${symbol}`);
      console.log(`   Owner: ${ownerBase58}`);
      console.log('   ✅ Stablecoin 初始化成功');
    } catch (error) {
      console.log('   ⚠️  无法验证 Stablecoin:', error.message);
    }
    console.log('');

    // ========================================
    // 步骤 6: 保存部署信息
    // ========================================
    console.log('6️⃣  保存部署信息...');

    const deploymentData = {
      proxyAdmin: proxyAdminBase58,
      implementation: implBase58,
      proxy: proxyBase58,
      deployer: deployerBase58,
      tokenName: tokenName,
      tokenSymbol: tokenSymbol,
      proxyType: 'CustomTransparentProxy + SafeProxyAdmin (OpenZeppelin)',
      version: 'v3.0.0',
      security: 'Based on OpenZeppelin v5.4.0',
      note: '使用安全的 OpenZeppelin ProxyAdmin + 自定义 TransparentProxy（Tron 兼容）'
    };

    const deploymentFile = saveDeployment(network, deploymentData);

    // ========================================
    // 部署总结
    // ========================================
    console.log('\n' + '='.repeat(70));
    console.log('✅ 部署完全成功！');
    console.log('='.repeat(70));
    console.log('');
    console.log('📋 合约地址:');
    console.log(`   ProxyAdmin (SafeProxyAdmin):  ${proxyAdminBase58}`);
    console.log(`   Implementation (Stablecoin):   ${implBase58}`);
    console.log(`   Proxy (主合约):                ${proxyBase58}`);
    console.log('');
    console.log('📝 重要信息:');
    console.log('   ✅ 使用 OpenZeppelin ProxyAdmin（经过安全审计）');
    console.log('   ✅ 使用 CustomTransparentProxy（Tron 兼容）');
    console.log('   ✅ 完全实现透明代理模式');
    console.log('   ✅ 只有 ProxyAdmin owner 可以升级');
    console.log('');
    console.log('🔒 安全特性:');
    console.log('   ✅ Admin 不能调用实现合约的函数（透明性保护）');
    console.log('   ✅ 只有 owner 可以通过 ProxyAdmin 升级');
    console.log('   ✅ 基于 OpenZeppelin v5.4.0（经过广泛审计）');
    console.log('   ✅ 避免了自定义实现的安全风险');
    console.log('');
    console.log('⚠️  安全提示:');
    console.log(`   - ProxyAdmin Owner: ${deployerBase58}`);
    console.log('   - 请妥善保管 owner 私钥！');
    console.log('   - 升级合约时通过 ProxyAdmin.upgradeAndCall() 操作');
    console.log('');

    if (network === 'nile') {
      console.log('🔗 TronScan 链接 (Nile Testnet):');
      console.log(`   ProxyAdmin:     https://nile.tronscan.org/#/contract/${proxyAdminBase58}`);
      console.log(`   Implementation: https://nile.tronscan.org/#/contract/${implBase58}`);
      console.log(`   Proxy:          https://nile.tronscan.org/#/contract/${proxyBase58}`);
      console.log('');
    }

    console.log('📂 部署信息文件:', deploymentFile);
    console.log('');
    console.log('🔄 下一步:');
    console.log('   1. 验证合约源代码:');
    console.log('      npm run flatten:all');
    console.log('      然后在 TronScan 上验证');
    console.log('');
    console.log('   2. 测试 Stablecoin 功能:');
    console.log('      通过 Proxy 地址交互（不要使用 Implementation 地址）');
    console.log('');
    console.log('   3. 升级测试:');
    console.log('      参考 UPGRADE_GUIDE.md');
    console.log('');
    console.log('🎉 恭喜！您现在拥有一个安全的可升级 Stablecoin 系统！');
    console.log('');

  } catch (error) {
    console.error('\n❌ 部署失败:', error.message);
    console.error(error);
    throw error;
  }
};
