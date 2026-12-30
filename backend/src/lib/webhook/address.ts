import { BlockList, isIP } from "node:net";

// Everything that is not on the public internet: this machine, private
// networks, Docker, cloud metadata (169.254.169.254) and reserved ranges
const RESERVED_IPV4: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

// Ranges inside the public one that can carry an IPv4 address, or are reserved
const RESERVED_IPV6: [string, number][] = [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
];

const reservedIpv4 = new BlockList();
for (const [network, prefix] of RESERVED_IPV4) reservedIpv4.addSubnet(network, prefix, "ipv4");

const publicIpv6 = new BlockList();
publicIpv6.addSubnet("2000::", 3, "ipv6");

const reservedIpv6 = new BlockList();
for (const [network, prefix] of RESERVED_IPV6) reservedIpv6.addSubnet(network, prefix, "ipv6");

const isPublicAddress = (address: string) => {
  const version = isIP(address);
  if (version === 4) return !reservedIpv4.check(address, "ipv4");
  if (version === 6) return publicIpv6.check(address, "ipv6") && !reservedIpv6.check(address, "ipv6");
  return false;
};

// "[::1]" and "localhost." are other ways to write "::1" and "localhost"
const hostOf = (url: URL) => url.hostname.replace(/^\[|\]$/g, "").replace(/\.+$/, "");

const LOCAL_NAME = /\.(localhost|local|internal|intranet|lan|home|corp|home\.arpa)$/;

// Judges the address or name alone. A name can still lead to a private address,
// so the address is checked again each time that something is sent.
const isPublicHost = (url: URL) => {
  const host = hostOf(url);
  if (isIP(host)) return isPublicAddress(host);
  // Docker services have names without a dot, such as "mysql"
  return host.includes(".") && !LOCAL_NAME.test(host);
};

export { hostOf, isPublicAddress, isPublicHost };
