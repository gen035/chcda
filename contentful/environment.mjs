// Creates an environment as a copy of master: node contentful/environment.mjs create <env>
import { createClient, fail, parseArguments } from './management.mjs';

const usage = 'node contentful/environment.mjs create <environment>';
if (process.argv[2] !== 'create') fail(`Usage: ${usage}`);
process.argv.splice(2, 1);
const { environment, options } = parseArguments(usage);
if (environment === 'master' || options.size) fail(`Usage: ${usage} (never "master")`);

const client = createClient();
const path = `/environments/${environment}`;

let found = await client.request('GET', path);
if (!found) {
  found = await client.request('PUT', path, {
    body: { name: environment },
    headers: { 'X-Contentful-Source-Environment': 'master' },
  });
}

const deadline = Date.now() + 5 * 60_000;
while (found.sys.status.sys.id !== 'ready') {
  if (found.sys.status.sys.id === 'failed') fail(`Environment "${environment}" could not be created.`);
  if (Date.now() > deadline) fail(`Environment "${environment}" is still not ready. Run this command again.`);
  await new Promise((resolve) => setTimeout(resolve, 3000));
  found = await client.request('GET', path);
}

console.log(`Environment "${environment}" is ready. Writes: ${client.writes}`);
