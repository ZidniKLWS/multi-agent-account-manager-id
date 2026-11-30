// MusK - Clash Verge Global Extension Script for Multi-Account Proxy Isolation
// Assigns dedicated local mixed HTTP/SOCKS ports (17891..17895) to Accounts 1..5
// Paste this code into Clash Verge -> Profiles -> Global Extension Script (or Edit Script)

const BASE_PORT = 17891;
const ACCOUNT_COUNT = 5; // Change this number if you need more accounts (e.g. 10)

function main(config) {
  const allNodes = (config.proxies || []).map((p) => p.name);
  if (!allNodes.length) return config;

  // Filter out notice / traffic / website nodes provided by some VPN subscriptions
  const validNodes = allNodes.filter(
    (n) => !/expire|traffic|reset|domain|homepage|website|notice|info/i.test(n)
  );
  const pool = validNodes.length ? validNodes : allNodes;

  config.listeners = config.listeners || [];
  config["proxy-groups"] = config["proxy-groups"] || [];
  config.rules = config.rules || [];

  for (let i = 1; i <= ACCOUNT_COUNT; i++) {
    const port = BASE_PORT + i - 1;
    const tag = `acct-${i}`;
    const groupName = `Account ${i} Exit`;
    const defaultNode = pool[(i - 1) % pool.length];
    const ordered = [defaultNode, ...pool.filter((n) => n !== defaultNode)];

    // 1. Create a dedicated local HTTP/SOCKS mixed listener for this account
    config.listeners.push({
      name: tag,
      type: "mixed",
      port,
      listen: "127.0.0.1",
      proxy: groupName,
    });

    // 2. Create a manual SELECT proxy group so you can switch nodes per account anytime
    config["proxy-groups"].push({
      name: groupName,
      type: "select",
      proxies: ordered,
    });

    // 3. Route inbound traffic from this port directly to its exit group
    config.rules.unshift(`IN-NAME,${tag},${groupName}`);
  }

  return config;
}
