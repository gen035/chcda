# La cité des ainés

Website of a housing cooperative for people 55 and over in Québec: https://www.lacitedesaines.ca. A home page and two policy pages, in French and English.

Next.js (App Router), React, next-intl and Contentful, hosted on Vercel.

## Commands

Node 22 (`engines` in `package.json`).

```sh
yarn install --frozen-lockfile
yarn dev                             # local server
yarn build && yarn start             # production build and server
yarn lint
npx tsc --noEmit
node contentful/check-content.mjs    # seed content and message files are complete
```

The build reads content from Contentful, so it needs the variables below.

## Environment variables

Set them in `.env.local` or in the host's settings.

| Name | Use |
| --- | --- |
| `NEXT_CONTENTFUL_SPACE_ID` | Contentful space |
| `NEXT_CONTENTFUL_ENVIRONMENT` | Contentful environment, `master` when unset |
| `NEXT_CONTENTFUL_ACCESS_TOKEN` | Published content |
| `NEXT_CONTENTFUL_PREVIEW_ACCESS_TOKEN` | Draft content |
| `NEXT_NODE_ENV` | `development` shows drafts and keeps search engines out (staging) |
| `NEXT_PUBLIC_EMAIL_SERVICE`, `NEXT_PUBLIC_EMAIL_TEMPLATE`, `NEXT_PUBLIC_EMAIL_TOKEN` | EmailJS, for the contact form |
| `NEXT_PUBLIC_GA` | Google Analytics ID; loaded only with the visitor's consent |
| `CONTENTFUL_MANAGEMENT_TOKEN` | Only for the scripts in `contentful/`, never on the host |

## Editing content

Page text, questions, policies, links and the contact email are edited in Contentful; publish the entry to put it online. Button and form labels and other interface text are in `messages/fr.json` and `messages/en.json`, and need a deployment.

- A published change appears within about five minutes. The first visit after that delay may still show the old page; reload.
- On staging, drafts appear within seconds.
- The home page entry links to one entry per section. Only the petition can be hidden, with "Show this section" or by unpublishing it. Unpublishing another section, the site settings or a policy does not remove it: the site keeps showing the last published version, and the next deployment may fail until it is published again.
- Changing the web address of a policy page breaks existing links, and the new address only works after a redeploy. Publish the change, wait five minutes, then redeploy; a normal redeploy is enough, with or without the build cache.

## Contentful scripts

They write through the management API and read `.env.local` only.

```sh
node contentful/environment.mjs create <environment>   # copy of master
node contentful/model.mjs <environment>                # content types
node contentful/seed.mjs <environment>                 # entries from contentful/content
```

- Work in a separate environment. Writing to `master` is refused without `--allow-master`.
- `seed.mjs` writes nothing if an entry was changed or deleted in Contentful since the last run. Copy those changes into `contentful/content` first; `--force=<id>[,<id>]` overwrites the named entries.
- `model.mjs` writes nothing if an existing type differs; `--update` overwrites it.
- Commit `contentful/seed-state.<environment>.json` after a run: it is how edits are detected.

## Fonts

Red Hat Display and Red Hat Text, under the SIL Open Font License 1.1: [`src/fonts/LICENSE.txt`](src/fonts/LICENSE.txt).
