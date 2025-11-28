/**
 * Save deployment addresses to JSON file
 * This file is called from migration scripts
 */

const fs = require('fs');
const path = require('path');

function saveDeployment(network, addresses) {
  const deploymentsDir = path.join(__dirname, '../deployments');

  // Create deployments directory if it doesn't exist
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentFile = path.join(deploymentsDir, `${network}.json`);

  // Add timestamp
  const deployment = {
    ...addresses,
    network: network,
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleString('en-US', { timeZone: 'UTC' })
  };

  // Save to file
  fs.writeFileSync(deploymentFile, JSON.stringify(deployment, null, 2));

  console.log('\n📝 Deployment addresses saved to:', deploymentFile);
  console.log(JSON.stringify(deployment, null, 2));

  return deploymentFile;
}

module.exports = { saveDeployment };
