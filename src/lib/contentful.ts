import 'server-only';

import { unstable_cache } from 'next/cache';

interface GraphQLError {
  message: string;
  extensions?: { contentful?: { code?: string } };
}

interface GraphQLResponse<T> {
  data?: T | null;
  errors?: GraphQLError[];
}

/** Which content the environment variables point at. */
function target() {
  const env = process.env;
  return {
    preview: env.NEXT_NODE_ENV === 'development',
    space: env.NEXT_CONTENTFUL_SPACE_ID,
    environment: env.NEXT_CONTENTFUL_ENVIRONMENT || 'master',
  };
}

/** `contentfulRequest` without the cache, for what must be current at build time. */
export async function freshContentfulRequest<T>(
  name: string,
  query: string,
  variables: Record<string, string>,
): Promise<T> {
  const env = process.env;
  const { preview, space, environment } = target();
  const token = preview ? env.NEXT_CONTENTFUL_PREVIEW_ACCESS_TOKEN : env.NEXT_CONTENTFUL_ACCESS_TOKEN;

  const failure = (cause: string) => new Error(`Contentful query "${name}" failed: ${cause}`);

  if (!space) throw failure('NEXT_CONTENTFUL_SPACE_ID is not set');
  if (!token) {
    throw failure(`${preview ? 'NEXT_CONTENTFUL_PREVIEW_ACCESS_TOKEN' : 'NEXT_CONTENTFUL_ACCESS_TOKEN'} is not set`);
  }

  const response = await fetch(`https://graphql.contentful.com/content/v1/spaces/${space}/environments/${environment}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { ...variables, preview } }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw failure(`HTTP ${response.status} from environment "${environment}": ${(await response.text()).slice(0, 500)}`);
  }

  const { data, errors }: GraphQLResponse<T> = await response.json();
  // A link to an unpublished entry arrives as null plus this error. The caller decides what null means.
  const fatal = errors?.filter((error) => error.extensions?.contentful?.code !== 'UNRESOLVABLE_LINK');
  if (fatal?.length) {
    throw failure(`environment "${environment}": ${fatal.map((error) => error.message).join('; ')}`);
  }
  if (!data) throw failure(`environment "${environment}" returned no data`);

  return data;
}

/**
 * Sends one query to the Contentful GraphQL API and returns what `parse` makes of its `data`.
 * Every query receives a `$preview: Boolean!` variable matching the token in use.
 *
 * Only data that `parse` accepts is cached: when it throws, for example on an unpublished section,
 * the last good data stays in use. The cache holds the raw data, since it outlives deployments and
 * `parse` may change between them. Pages stay static and revalidate with the same delay.
 */
export async function contentfulRequest<T, R>(
  name: string,
  query: string,
  variables: Record<string, string>,
  parse: (data: T) => R,
): Promise<R> {
  const { preview, space, environment } = target();
  // The arguments are part of the key. The target is not an argument, so it is listed here.
  const keyParts = ['contentful', space ?? '', environment, preview ? 'preview' : 'published'];
  const load = async (...request: [string, string, Record<string, string>]) => {
    const data = await freshContentfulRequest<T>(...request);
    parse(data);
    return data;
  };
  return parse(await unstable_cache(load, keyParts, { revalidate: preview ? 1 : 300 })(name, query, variables));
}
