/**
 * 扁平化 CustomTransparentProxy 合约
 *
 * 因为 CustomTransparentProxy 引用了 OpenZeppelin v5 合约，
 * 我们需要手动处理扁平化
 */

const fs = require('fs');
const path = require('path');

// 输出目录
const OUTPUT_DIR = path.join(__dirname, '../verify-flattened');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// OpenZeppelin v5 合约路径
const OZ_PATH = path.join(__dirname, '../node_modules/@openzeppelin/contracts');

// 手动定义依赖顺序（避免循环依赖）
const DEPENDENCIES = [
  'utils/StorageSlot.sol',
  'utils/Address.sol',
  'utils/Errors.sol',
  'interfaces/draft-IERC6093.sol',
  'proxy/beacon/IBeacon.sol',
  'interfaces/IERC1967.sol',
  'proxy/ERC1967/ERC1967Utils.sol',
  'proxy/Proxy.sol',
  'proxy/ERC1967/ERC1967Proxy.sol'
];

function readContract(filename) {
  const fullPath = path.join(OZ_PATH, filename);
  let content = fs.readFileSync(fullPath, 'utf8');

  // 移除 SPDX 许可证（只保留第一个）
  content = content.replace(/\/\/ SPDX-License-Identifier:.*\n/g, '');

  // 移除 pragma
  content = content.replace(/pragma solidity.*;\n/g, '');

  // 移除 import 语句
  content = content.replace(/import .*;\n/g, '');

  // 移除多余的空行
  content = content.replace(/\n\n\n+/g, '\n\n');

  return content.trim();
}

function flattenCustomTransparentProxy() {
  console.log('📄 扁平化 CustomTransparentProxy...\n');

  let output = '';

  // 添加 SPDX 和 pragma
  output += '// SPDX-License-Identifier: MIT\n';
  output += 'pragma solidity ^0.8.22;\n\n';

  // 添加依赖合约
  console.log('📦 添加 OpenZeppelin 依赖:');
  for (const dep of DEPENDENCIES) {
    console.log(`   - ${dep}`);
    output += `// File: @openzeppelin/contracts/${dep}\n\n`;
    output += readContract(dep);
    output += '\n\n';
  }

  // 添加 CustomTransparentProxy
  console.log('   - CustomTransparentProxy.sol (主合约)\n');
  output += '// File: contracts/CustomTransparentProxy.sol\n\n';

  const customProxyPath = path.join(__dirname, '../contracts/CustomTransparentProxy.sol');
  let customProxy = fs.readFileSync(customProxyPath, 'utf8');

  // 移除 SPDX 和 pragma
  customProxy = customProxy.replace(/\/\/ SPDX-License-Identifier:.*\n/g, '');
  customProxy = customProxy.replace(/pragma solidity.*;\n/g, '');
  customProxy = customProxy.replace(/import .*;\n/g, '');
  customProxy = customProxy.replace(/\n\n\n+/g, '\n\n');

  output += customProxy.trim();
  output += '\n';

  // 写入文件
  const outputPath = path.join(OUTPUT_DIR, 'CustomTransparentProxy_flat.sol');
  fs.writeFileSync(outputPath, output);

  const lines = output.split('\n').length;
  const size = (output.length / 1024).toFixed(2);

  console.log('✅ 扁平化完成！\n');
  console.log('📊 统计:');
  console.log(`   文件大小: ${size} KB`);
  console.log(`   总行数: ${lines}`);
  console.log(`   输出: ${outputPath}\n`);

  console.log('📝 验证信息:');
  console.log('   合约: CustomTransparentProxy');
  console.log('   编译器: v0.8.22+commit.5ed3e10f');
  console.log('   优化: Yes (200 runs)');
  console.log('   许可证: MIT\n');
}

// 执行扁平化
try {
  flattenCustomTransparentProxy();
  console.log('🎉 所有文件扁平化完成！');
} catch (error) {
  console.error('❌ 扁平化失败:', error.message);
  console.error(error);
  process.exit(1);
}
