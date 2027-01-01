# Contributing

Bug reports, fixes and small improvements are welcome. Open an issue before a large change or a new component.

## Set up
```bash
npm install
npm run typecheck
npm test
```

After a change in `registry/`, run `npm run build` and commit what it makes: the pages, `llms.txt` and the files in `r/`.
The checks fail when they are out of date.

## Rules
- Contribute only work that you have the right to share under the MIT licence.
- Name the source and licence of third-party code, icons, fonts and images.
- Keep pull requests small, and say what you tested.
- Never include secrets or data of real people. Use invented names and `example.com` addresses.
- Ask before you add a package.

## A component
- Lives in `registry/<name>/`, with its source and an `item.json` that describes it. Its `README.md` is made from that file.
- Has a light and a dark picture in `.github/assets/components/`, 1000 pixels wide.
- Works with the keyboard, a screen reader, large text, right-to-left text and reduced motion.
- Uses the standard shadcn colour names, so that it takes on the look of each app.
- Covers loading, empty and error states where they can happen.
- Makes no network requests and contains no tracking.
