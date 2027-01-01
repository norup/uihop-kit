// Everything that people and agents read is made from registry/<name>/item.json, so it always matches the code:
//   r/<name>.json              installable files in the shadcn registry format, and r/registry.json with all of them
//   registry/<name>/README.md  a page for each component
//   README.md, llms.txt        the lists of components
//   dist/src                   the files at the places they get in an app, for the type check, and every example (not in git)
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const repo = "https://github.com/norup/uihop-kit"
const raw = "https://raw.githubusercontent.com/norup/uihop-kit/main"
// To serve a copy of your own: REGISTRY_URL=https://example.com/r npm run build
const origin = (process.env.REGISTRY_URL ?? `${raw}/r`).replace(/\/$/, "")
// In an app, our components live beside those of shadcn/ui and never replace them: both have a button and a dialog.
// The source here keeps the usual "@/components/ui", and this changes it in everything that is made.
const folder = "components/uihop"
const moved = (text) => text.replaceAll("components/ui/", `${folder}/`)
const folders = { "registry:ui": folder, "registry:lib": "lib", "registry:hook": "hooks", "registry:component": "components" }
const order = ["Actions", "Forms", "Charts", "Motion", "Data display", "Navigation", "Overlays", "Feedback", "AI workspace", "Account"]
const place = (file) => moved(file.target ?? `${folders[file.type] ?? "components"}/${file.path}`)
const put = (path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text) }

const items = readdirSync(join(root, "registry"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => {
  const item = JSON.parse(readFileSync(join(root, "registry", name, "item.json"), "utf8"))
  if (item.name !== name) throw new Error(`registry/${name}: the name in item.json is ${item.name}`)
  return { dependencies: [], registryDependencies: [], ...item, group: item.meta.group ?? "Account" }
}).sort((a, b) => a.title.localeCompare(b.title, "en"))
const byName = new Map(items.map((item) => [item.name, item]))
const own = (item) => item.registryDependencies.filter((one) => one.startsWith("@uihop/")).map((one) => {
  const found = byName.get(one.slice(7))
  if (!found) throw new Error(`registry/${item.name}: ${one} does not exist`)
  return found
})
for (const item of items) if (!order.includes(item.group)) throw new Error(`registry/${item.name}: unknown group ${item.group}`)
const groups = order.map((name) => [name, items.filter((item) => item.group === name)])
const add = (name) => `npx shadcn@latest add ${origin}/${name}.json`

// Installable files
for (const old of ["dist", "r"]) rmSync(join(root, old), { recursive: true, force: true })
const index = items.map(({ docs: _, meta, group, files, registryDependencies, ...item }) => {
  const out = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    registryDependencies: registryDependencies.map((one) => one.replace(/^@uihop\/(.+)$/, `${origin}/$1.json`)),
    categories: [group.toLowerCase().replaceAll(" ", "-")],
    files: files.map((file) => ({ ...file, target: place(file), content: moved(readFileSync(join(root, "registry", item.name, file.path), "utf8")) })),
    meta: { version: meta.version, kind: meta.kind },
  }
  put(`r/${item.name}.json`, `${JSON.stringify(out, null, 2)}\n`)
  for (const file of out.files) put(`dist/src/${file.target}`, file.content)
  const { $schema: __, ...rest } = out
  return { ...rest, files: out.files.map(({ content: ___, ...file }) => file) }
})
put("r/registry.json", `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "uihop", homepage: repo, items: index }, null, 2)}\n`)
put("dist/src/lib/utils.ts", `import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\n\nexport const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))\n`)

// A page for each component
const list = (title, lines) => (lines?.length ? `## ${title}\n\n${lines.map((line) => `- ${line}`).join("\n")}\n\n` : "")
const cell = (text) => text.replaceAll("|", "\\|").replaceAll("\n", " ")
const table = (title, head, rows) => (rows?.length ? `## ${title}\n\n| ${head.join(" | ")} |\n|${" --- |".repeat(head.length)}\n${rows.map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n")}\n\n` : "")
const code = (text) => `\`${text}\``
const picture = (path, alt, up = "") => `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${up}.github/assets/${path}-dark.webp">\n  <img alt="${alt.replaceAll('"', "&quot;")}" src="${up}.github/assets/${path}-light.webp" width="100%">\n</picture>`
for (const item of items) {
  const { docs, meta } = item, needs = own(item)
  put(`dist/src/examples/${item.name}.tsx`, moved(docs.usage))
  if (!existsSync(join(root, `.github/assets/components/${item.name}-light.webp`))) throw new Error(`.github/assets/components: no picture of ${item.name}`)
  put(`registry/${item.name}/README.md`, moved(`<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# ${item.title}

${item.description}

${picture(`components/${item.name}`, `${item.title}, a React component: ${item.description}`, "../../")}

## Install

\`\`\`bash
${add(item.name)}
\`\`\`

${[`Adds ${item.files.map((file) => code(place(file))).join(", ")} to your app.`,
    needs.length && `Brings along ${needs.map((one) => `[${one.title}](../${one.name})`).join(", ")}.`,
    item.dependencies.length ? `Installs ${item.dependencies.map(code).join(", ")}.` : "Needs no npm package beyond React and the shadcn setup."].filter(Boolean).join(" ")}

## Example

\`\`\`tsx
${docs.usage.trim()}
\`\`\`

${table("Props", ["Prop", "Type", "Default", "What it does"], docs.props?.map((prop) => [code(prop.name), code(prop.type), prop.default ? code(prop.default) : "", prop.description]))}${table("Keyboard", ["Keys", "What happens"], docs.keyboard?.map((one) => [one.keys, one.action]))}${list("When to use it", docs.whenToUse)}${list("When not to use it", docs.whenNotToUse)}${list("Good to know", docs.notes)}${list("Check after installing", meta.checks)}---

[**Try it live**](https://uihop.com/${meta.kind === "component" ? "components" : "screens"}/${item.name}) · [All components](../../README.md#components) · Group: ${item.group} · Version ${meta.version} · [Source](.)
`))
}

// The lists
const readme = readFileSync(join(root, "README.md"), "utf8")
const [start, end] = ["<!-- components:start -->", "<!-- components:end -->"]
if (!readme.includes(start) || !readme.includes(end)) throw new Error("README.md: the component markers are gone")
put("README.md", readme.slice(0, readme.indexOf(start) + start.length) + `\n\n${groups.map(([name, all]) => `### ${name}\n\n| Component | What it does |\n| --- | --- |\n${all.map((item) => `| [**${item.title.replaceAll(" ", "&nbsp;")}**](registry/${item.name}) | ${cell(item.description)} |`).join("\n")}`).join("\n\n")}\n\n` + readme.slice(readme.indexOf(end)))
put("llms.txt", `# UIHop

> Free, open source React components (MIT). ${items.length} components for forms, charts, motion, overlays, navigation, feedback and AI products. React 19, Tailwind CSS 4, shadcn registry format. The source is copied into the app, and the app's own shadcn colours apply.

How to use this file: find a component by its description, read its page, show the user what will be added, then install it from the app's root folder.

- Install: \`npx shadcn@latest add ${origin}/<name>.json\`
- Page with example, props, keyboard, and when not to use it: ${raw}/registry/<name>/README.md
- Live demo: https://uihop.com/components/<name>
- MCP server (HTTP): https://uihop.com/mcp
- Everything as JSON: ${origin}/registry.json
- Needs: components.json from shadcn, React 19, Tailwind CSS 4. Without components.json, ask the user before \`npx shadcn@latest init\`.
- Files go to \`components/uihop/\`, beside \`components/ui/\`, so they do not replace components of shadcn/ui.
- Never replace a file that the user has changed without asking.
- Colours come from shadcn variables such as --primary. Change those, not the component files.

${groups.map(([name, all]) => `## ${name}\n\n${all.map((item) => `- [${item.title}](${raw}/registry/${item.name}/README.md): ${item.description} Name: \`${item.name}\``).join("\n")}`).join("\n\n")}
`)
// Two examples import a file that the reader writes. The type check needs a stand-in.
put("dist/src/examples/send-file.ts", `export declare function sendFile(file: File, options: { signal: AbortSignal; onProgress: (part: number) => void }): Promise<string>\n`)
put("dist/src/examples/actions.ts", `export declare function renameBoat(name: string): Promise<void>\n`)
// Some examples show the links and the router of Next.js, which this repository does not need.
put("dist/src/examples/next.d.ts", `declare module "next/link" {
  const Link: (props: import("react").ComponentProps<"a"> & { href: string }) => import("react").ReactNode
  export default Link
}
declare module "next/navigation" {
  export function usePathname(): string
  export function useSearchParams(): URLSearchParams
  export function useRouter(): { push(href: string): void; replace(href: string): void; refresh(): void }
}
`)
console.log(`Built ${items.length} components`)
