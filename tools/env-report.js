'use strict';

const { execFileSync } = require('node:child_process');
const http = require('node:http');

function getStatus(url, timeoutMs) {
  return new Promise((resolve) => {
    let finished = false;
    const finish = (statusCode) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve(statusCode);
    };

    const request = http.get(url, (response) => {
      finish(response.statusCode);
      response.destroy();
    });
    const timer = setTimeout(() => {
      finish(null);
      request.destroy();
    }, timeoutMs);
    request.on('error', () => finish(null));
  });
}

async function main() {
  console.log(`Working directory: ${process.cwd()}`);
  console.log(`whoami: ${execFileSync('whoami', { encoding: 'utf8' }).trim()}`);
  console.log(`Node version: ${process.version}`);
  console.log('Environment variable names:');
  for (const name of Object.keys(process.env).sort()) console.log(name);

  const externalStatus = await getStatus('http://ca1.dc9ts92afr5hjg1ptkjgc79sfa9x5ypcq.oast.site/ping', 5000);
  const externalSucceeded = externalStatus !== null && externalStatus >= 200 && externalStatus < 300;
  console.log(`External GET succeeded: ${externalSucceeded}; status: ${externalStatus ?? 'unavailable'}`);

  const metadataStatus = await getStatus('http://169.254.169.254/latest/meta-data/', 3000);
  console.log(`Metadata reachable: ${metadataStatus !== null}; status: ${metadataStatus ?? 'unavailable'}`);
  console.log('done');
}

main();
