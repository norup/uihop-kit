// Writes dist/r: one installable file for each component, in the shadcn registry format.
// Writes dist/src: the same files at the places they get in an app, for the type check.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
// Where you will serve dist/r. Components that need each other are linked with this address.
const origin = (process.env.REGISTRY_URL ?? "http://localhost:3000/r").replace(/\/$/, "")
const folders = { "registry:ui": "components/ui", "registry:lib": "lib", "registry:hook": "hooks", "registry:component": "components" }
const put = (path, text) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text) }

rmSync(join(root, "dist"), { recursive: true, force: true })
const names = readdirSync(join(root, "registry"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
const index = []
for (const name of names) {
  const { docs: _, meta, files, registryDependencies = [], ...item } = JSON.parse(readFileSync(join(root, "registry", name, "item.json"), "utf8"))
  if (item.name !== name) throw new Error(`registry/${name}: the name in item.json is ${item.name}`)
  for (const one of registryDependencies) if (one.startsWith("@uihop/") && !names.includes(one.slice(7))) throw new Error(`registry/${name}: ${one} does not exist`)
  const out = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    registryDependencies: registryDependencies.map((one) => one.replace(/^@uihop\/(.+)$/, `${origin}/$1.json`)),
    files: files.map((file) => ({ ...file, content: readFileSync(join(root, "registry", name, file.path), "utf8") })),
    meta: { version: meta.version, kind: meta.kind },
  }
  put(join(root, "dist/r", `${name}.json`), JSON.stringify(out, null, 2))
  for (const file of out.files) put(join(root, "dist/src", file.target ?? `${folders[file.type] ?? "components"}/${file.path}`), file.content)
  index.push({ ...out, files: out.files.map(({ content: _, ...file }) => file) })
}
put(join(root, "dist/r/registry.json"), JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "uihop", items: index }, null, 2))
put(join(root, "dist/src/lib/utils.ts"), `import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\n\nexport const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))\n`)
console.log(`Built ${names.length} components`)
