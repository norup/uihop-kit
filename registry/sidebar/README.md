<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sidebar

Main navigation: a column that collapses to icons, a menu on phones, counts, nested pages and several workspaces.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sidebar-dark.webp">
  <img alt="Sidebar, a React component: Main navigation: a column that collapses to icons, a menu on phones, counts, nested pages and several workspaces." src="../../.github/assets/components/sidebar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sidebar.json
```

Adds `components/uihop/sidebar.tsx` to your app. Brings along [Menu](../menu), [Tooltip](../tooltip). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CalendarDays, ClipboardList, MessageSquare } from "lucide-react"
import type { ReactNode } from "react"
import { Sidebar } from "@/components/uihop/sidebar"

export function AppShell({ children, unread, collapsed }: { children: ReactNode; unread: number; collapsed: boolean }) {
  const path = usePathname()
  const router = useRouter()
  return (
    <div className="md:flex">
      <Sidebar
        path={path}
        renderLink={(props) => <Link {...props} />}
        sections={[
          { items: [
            { label: "Today", href: "/", icon: <CalendarDays /> },
            { label: "Messages", href: "/messages", icon: <MessageSquare />, count: unread, waiting: true },
          ] },
          { label: "Yard", items: [
            { label: "Work orders", icon: <ClipboardList />, items: [{ label: "Open", href: "/orders/open" }, { label: "Done", href: "/orders/done" }] },
          ] },
        ]}
        workspaces={[{ id: "halden", name: "Halden Yard" }, { id: "skagen", name: "Skagen Boats", detail: "Viewer" }]}
        workspace="halden"
        onWorkspaceChange={(id) => router.push(`/open/${id}`)}
        defaultCollapsed={collapsed}
        onCollapsedChange={(next) => { document.cookie = `sidebar=${next ? "icons" : "open"}; path=/; max-age=31536000; samesite=lax` }}
        contentId="content"
      />
      <main id="content" tabIndex={-1} className="min-w-0 flex-1 outline-none">{children}</main>
    </div>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `sections` | `{ label?, items }[]` |  | Required. An item is a page `{ label, href, icon?, count?, waiting? }` or a group `{ label, icon?, items }` with one more level of pages. |
| `path` | `string` |  | Required. The path of this page. The longest matching href is marked as current, so /boats/12 marks /boats. |
| `renderLink` | `(props) => ReactElement` | `a plain link` | Your router link. Pass every prop on. |
| `workspaces, workspace` | `{ id, name, detail? }[], string` |  | Required. One workspace shows its name. Several become a menu. |
| `onWorkspaceChange` | `(id) => unknown` |  | Return a promise to show a slow change. If it rejects, the sidebar says which workspace did not open. |
| `workspaceMenu` | `ReactNode` |  | MenuItem or MenuLinkItem at the end of the workspace menu. |
| `SidebarLink: count, waiting` | `number, boolean` |  | `waiting` means that the count asks for something. It gets a badge, and a dot where the number has no room. |
| `footer` | `ReactNode \| (collapsed) => ReactNode` |  | Always visible at the bottom. |
| `collapsed, defaultCollapsed, onCollapsedChange` | `boolean, boolean, (collapsed) => void` |  | Icons only, from 768px up. Remember it in a cookie and read it on the server, so the page does not jump. |
| `contentId` | `string` |  | The id of your main element. Adds a "Skip to content" link. |
| `locale` | `string` | `"en"` | How counts are written. |
| `messages` | `object` |  | Replaces any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab, Shift+Tab | Moves through the pages. The first stop is the link that skips them, if contentId is set. |
| Enter, Space on a group | Opens or closes it. Collapsed, it opens a menu with its pages. |
| Escape | Closes the phone menu or an open menu and returns focus. |

## When to use it

- An app with about four to fifteen main pages.
- People who work in several workspaces.

## When not to use it

- Two or three pages. Use tabs or links in the header.
- A marketing site.

## Good to know

- The sidebar is a client component. Load counts on the server and pass them in.
- Leave out pages that the person may not open, and check it again on the server.
- In a row layout use a parent with `md:flex`, not `flex`, because on phones it is a bar above the page.
- The bar on phones sticks to the top at 56px. Give anchors enough scroll margin.
- The aside is as tall as the screen. Inside a smaller frame pass className="h-full".
- Every href must be different. Groups have one level only.
- The example also uses the menu and tooltip items, which are installed with it.

## Check after installing

- Open a page inside a group, close the group and confirm that the group is still marked.
- Collapse it and confirm with the keyboard that every page can be reached and named.
- At 375px wide, open the menu, choose a page and confirm that the menu closes and the bar shows the new page.
- Make onWorkspaceChange reject and confirm that the old workspace stays and the message names the other one.

---

[**Try it live**](https://uihop.com/components/sidebar) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
