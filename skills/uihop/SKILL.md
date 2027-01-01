---
name: uihop
description: Choose, install and check UIHop React components (forms, charts, motion, overlays, and states such as offline, conflict and load errors) in a project that uses shadcn and Tailwind CSS 4. Use when the user asks for UIHop, or wants a ready-made React component of this kind.
---

# UIHop

UIHop is a free, MIT-licensed set of React components. They are copied into the project with the shadcn command line tool.

## Choose
1. Read https://raw.githubusercontent.com/norup/uihop-kit/main/llms.txt and find components by what they do.
2. Read the page of each candidate: `https://raw.githubusercontent.com/norup/uihop-kit/main/registry/<name>/README.md`. "When not to use it" often names a better one.
3. Check the project first. If it already has a component that does the job, say so.

## Install
1. The project needs React 19, Tailwind CSS 4 and `components.json`. If `components.json` is missing, ask before running `npx shadcn@latest init`.
2. Tell the user which files and packages will be added. The page lists them.
3. After the user agrees, run this in the folder of `components.json`: `npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/<name>.json`
4. Never pass `--overwrite` without asking. The user may have changed a file with the same name.

## Use
- Components are in `components/uihop/`. Those in `components/ui/` belong to shadcn/ui: leave them as they are, and mind which button you import.
- Start from the example on the page. Do not invent props.
- Match the brand with shadcn variables such as `--primary` in the global CSS, not in the component files.
- Connect real data and real errors. The components show failures, but the app must report them.

## Check
1. Run the project's type check and build.
2. Do every check under "Check after installing" on the component's page.
3. Look at the result in light and dark, at 320 pixels wide, and with the keyboard only.
4. Tell the user what you checked and what you did not.
