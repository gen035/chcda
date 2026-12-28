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

Page text, questions, policies, buttons, links and the contact email are edited in Contentful; publish the entry to put it online. The menu, form labels, cookie settings, 404 page and other interface text are in `messages/fr.json` and `messages/en.json`, and need a deployment.

- A published change appears within about five minutes. The first visit after that delay may still show the old page; reload.
- On staging, drafts appear within seconds.
- The home page entry links to one entry per section. Only the petition can be hidden, with "Show this section" or by unpublishing it. Unpublishing another section, the site settings or a policy does not remove it: the site keeps showing the last published version, and the next deployment may fail until it is published again.
- A "Button or link" entry holds its text, its link and whether it opens in a new tab. The hero, members and petition sections and the site settings link to these entries, and one entry can serve several places. Remove it from a list to hide it there; unpublish it to hide it everywhere (staging keeps showing it, as it shows drafts).
- Changing the web address of a policy page breaks existing links, and the new address only works after a redeploy. Publish the change, wait five minutes, then redeploy; a normal redeploy is enough, with or without the build cache.

## Styles

SCSS in `styles/`, with [BEM](https://getbem.com/naming/) class names. `main.scss` lists every file, in order.

| Folder | Content |
| --- | --- |
| `styles/base/` | Colours of both themes (`_theme.scss`), plain HTML elements, single-purpose classes |
| `styles/blocks/` | One file per block, named after it: `.cookie-banner__title` is in `_cookie-banner.scss` |
| `styles/tools/` | Variables (menu breakpoint, stacking order) and mixins |

- **Block** `.button`, **element** `.hero__title`, **modifier** `.button--white`. An element can have classes from two blocks: `button main-nav__button`.
- To change a colour, edit `_theme.scss`, in both the light and the dark list. The few marked "the same in both themes" are only in the first.
- To add a block, create its file in `styles/blocks/` and add it to `main.scss`.
- Style classes, not tags. The exceptions are `base/_elements.scss`; texts written in Contentful, whose elements have no classes (`.prose`, `.petition__text` and the answers in `.faq`); and the few `html` and `body` rules in `_cookie-banner.scss`, `_main-nav.scss` and `_not-found.scss`, for what these blocks change on the whole page.
- Scripts find these classes, so renaming them means changing the code too: `.menu-button`, `.theme-button`, `.not-found`.

## Contentful scripts

They write through the management API and read `.env.local` only.

```sh
node contentful/environment.mjs create <environment>   # copy of master
node contentful/model.mjs <environment>                # content types
node contentful/seed.mjs <environment>                 # entries from contentful/content
```

- Work in a separate environment. Writing to `master` is refused without `--allow-master`.
- `seed.mjs` writes nothing if an entry was changed or deleted in Contentful since the last run. Copy those changes into `contentful/content` first; `--force=<id>[,<id>]` overwrites the named entries.
- `model.mjs` writes nothing if an existing type differs; `--update` overwrites it. Fields that are no longer in the script are listed, and only deleted with `--update --delete-fields`; run `seed.mjs` right after.
- Commit `contentful/seed-state.<environment>.json` after a run: it is how edits are detected.

## Fonts

Red Hat Display and Red Hat Text, under the SIL Open Font License 1.1: [`src/fonts/LICENSE.txt`](src/fonts/LICENSE.txt).
