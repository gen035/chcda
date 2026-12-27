// Shared helpers for the scripts that write to Contentful through the management API.

const ENVIRONMENT_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

export const fail = (message) => {
  console.error(message);
  process.exit(1);
};

/**
 * Reads `<environment> [flags]` from the command line. `master` needs --allow-master.
 * A flag declared as `--name=` takes a value. `options` maps each given flag to its value.
 * Exits before any network call when the arguments are not acceptable.
 */
export function parseArguments(usage, flags = []) {
  const args = process.argv.slice(2);
  const known = ['--allow-master', ...flags];
  const options = new Map();
  for (const arg of args.filter((arg) => arg.startsWith('--'))) {
    const [name, value] = arg.split(/=(.*)/s);
    if (known.includes(`${name}=`)) {
      if (!value) fail(`${name} needs a value: ${name}=<id>[,<id>]\nUsage: ${usage}`);
    } else if (value !== undefined || !known.includes(name)) {
      fail(`Usage: ${usage}`);
    }
    options.set(name, value);
  }
  const names = args.filter((arg) => !arg.startsWith('--'));
  if (names.length !== 1) fail(`Usage: ${usage}`);
  const [environment] = names;
  if (!ENVIRONMENT_ID.test(environment)) fail(`Invalid environment name: "${environment}"`);
  if (environment === 'master' && !options.has('--allow-master')) {
    fail('Refusing to write to "master" without --allow-master.');
  }
  return { environment, options };
}

export function createClient() {
  try {
    process.loadEnvFile(new URL('../.env.local', import.meta.url));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const { NEXT_CONTENTFUL_SPACE_ID: space, CONTENTFUL_MANAGEMENT_TOKEN: token } = process.env;
  if (!space || !token) fail('NEXT_CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN must be set (.env.local).');

  const client = { writes: 0 };

  /** Returns the parsed response, or null for a GET on something that does not exist. */
  client.request = async (method, path, { body, headers } = {}) => {
    for (;;) {
      const response = await fetch(`https://api.contentful.com/spaces/${space}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/vnd.contentful.management.v1+json',
          ...headers,
        },
        body: body && JSON.stringify(body),
      });
      if (response.status === 429) {
        const seconds = Number(response.headers.get('x-contentful-ratelimit-reset') ?? 1);
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
        continue;
      }
      if (response.status === 404 && method === 'GET') return null;
      const text = await response.text();
      if (!response.ok) throw new Error(`${method} ${path} failed with ${response.status}: ${text}`);
      if (method !== 'GET') client.writes += 1;
      return text ? JSON.parse(text) : {};
    }
  };

  return client;
}

/** Stops when the name is an alias of master, or the environment that the master alias points to. */
export async function requireEnvironment(client, environment, options) {
  const found = await client.request('GET', `/environments/${environment}`);
  if (!found) fail(`Environment "${environment}" does not exist. Run: node contentful/environment.mjs create ${environment}`);
  const isMaster =
    found.sys.aliasedEnvironment?.sys.id === 'master' ||
    found.sys.id === 'master' ||
    found.sys.aliases?.some((alias) => alias.sys.id === 'master');
  if (isMaster && !options.has('--allow-master')) {
    fail(`"${environment}" is the master environment. Refusing to write without --allow-master.`);
  }
}

/** True when the published version is the latest one. */
export const isPublished = ({ sys }) => sys.publishedVersion !== undefined && sys.version === sys.publishedVersion + 1;
