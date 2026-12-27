import 'server-only';

interface GraphQLError {
  message: string;
  extensions?: { contentful?: { code?: string } };
}

interface GraphQLResponse<T> {
  data?: T | null;
  errors?: GraphQLError[];
}

/**
 * Sends one query to the Contentful GraphQL API. `T` describes `data`.
 * Every query receives a `$preview: Boolean!` variable matching the token in use.
 */
export async function contentfulRequest<T>(
  name: string,
  query: string,
  variables: Record<string, string>,
): Promise<T> {
  const env = process.env;
  const preview = env.NEXT_NODE_ENV === 'development';
  const space = env.NEXT_CONTENTFUL_SPACE_ID;
  const environment = env.NEXT_CONTENTFUL_ENVIRONMENT || 'master';
  // COOP-009 removes the REDESIGN names once the old data layer is gone.
  const token = preview
    ? (env.NEXT_CONTENTFUL_REDESIGN_PREVIEW_ACCESS_TOKEN ?? env.NEXT_CONTENTFUL_PREVIEW_ACCESS_TOKEN)
    : (env.NEXT_CONTENTFUL_REDESIGN_ACCESS_TOKEN ?? env.NEXT_CONTENTFUL_ACCESS_TOKEN);

  const failure = (cause: string) => new Error(`Contentful query "${name}" failed: ${cause}`);

  if (!space) throw failure('NEXT_CONTENTFUL_SPACE_ID is not set');
  if (!token) {
    throw failure(`${preview ? 'NEXT_CONTENTFUL_PREVIEW_ACCESS_TOKEN' : 'NEXT_CONTENTFUL_ACCESS_TOKEN'} is not set`);
  }

  const response = await fetch(`https://graphql.contentful.com/content/v1/spaces/${space}/environments/${environment}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { ...variables, preview } }),
    // Not `no-store` for preview: that would turn the statically rendered pages into dynamic ones.
    next: { revalidate: preview ? 1 : 300 },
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
