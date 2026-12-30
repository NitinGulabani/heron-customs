import { lookup as resolveName } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP, LookupFunction } from "node:net";
import { hostOf, isPublicAddress } from "./address";

const TIMEOUT = 10_000; // for the whole request

type PostParams = {
  url: string;
  headers: Record<string, string>;
  body: string;
  timeout?: number;
  isAllowed?: (address: string) => boolean; // tests send to this machine
};

const blocked = () => new Error("The URL does not lead to a public address");

// Connects only to addresses that were checked. Checking the name first and
// connecting later would let its owner change the address in between.
const checkedLookup = (isAllowed: (address: string) => boolean): LookupFunction => {
  return (hostname, options, callback) => {
    resolveName(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) return callback(error, []);
      if (!addresses.length || !addresses.every(({ address }) => isAllowed(address))) {
        return callback(blocked(), []);
      }
      if (options.all) return callback(null, addresses);
      callback(null, addresses[0].address, addresses[0].family);
    });
  };
};

// Returns the status of the answer. Redirects are not followed, because they
// could lead to a private address, and the body of the answer is not read.
const post = async (params: PostParams) => {
  const { url, headers, body, timeout = TIMEOUT, isAllowed = isPublicAddress } = params;
  const target = new URL(url);
  const host = hostOf(target);
  // An address in the URL is used without a lookup
  if (isIP(host) && !isAllowed(host)) throw blocked();

  const { request } = target.protocol === "https:" ? https : http;

  return new Promise<number>((resolve, reject) => {
    const sent = request(
      target,
      {
        method: "POST",
        agent: false, // a kept connection would skip the check
        lookup: checkedLookup(isAllowed),
        signal: AbortSignal.timeout(timeout),
        headers: { ...headers, "Content-Length": Buffer.byteLength(body) },
      },
      (answer) => {
        answer.on("error", () => {}); // the status is all that counts
        resolve(answer.statusCode ?? 0);
        answer.destroy();
      },
    );
    sent.on("error", (error) => {
      const isTimeout = error.name === "AbortError" || error.name === "TimeoutError";
      reject(isTimeout ? new Error(`No answer within ${timeout / 1000} seconds`) : error);
    });
    sent.end(body);
  });
};

export { post };
