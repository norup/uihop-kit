<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Table

Plain table parts with 52px rows and sortable headers. In a narrow space it scrolls or becomes a labelled list.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/table-dark.webp">
  <img alt="Table, a React component: Plain table parts with 52px rows and sortable headers. In a narrow space it scrolls or becomes a labelled list." src="../../.github/assets/components/table-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/table.json
```

Adds `components/uihop/table.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSortHead, type TableSort } from "@/components/uihop/table"

export function Boats({ boats }: { boats: { id: string; name: string; berth: string }[] }) {
  const [sort, setSort] = useState<TableSort>({ column: "name", direction: "ascending" })
  const rows = [...boats].sort((a, b) => a.name.localeCompare(b.name, "en") * (sort.direction === "ascending" ? 1 : -1))
  return (
    <Table narrow="list" aria-label="Boats">
      <TableHeader>
        <TableRow>
          <TableSortHead column="name" sort={sort} onSortChange={setSort}>Boat</TableSortHead>
          <TableHead>Berth</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((boat) => (
          <TableRow key={boat.id}>
            <TableCell rowHeader>{boat.name}</TableCell>
            <TableCell label="Berth">{boat.berth}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Table: narrow` | `"scroll" \| "list"` | `"scroll"` | What happens in a narrow space. The list starts when the table has less than 576px. |
| `Table: aria-label` | `string` |  | Names the table, and the scrolling area around it. |
| `TableSortHead: column` | `string` |  | Required. The key of this column in sort. |
| `TableSortHead: sort` | `{ column, direction } \| null` |  | Required. The current sort. |
| `TableSortHead: onSortChange` | `(sort: TableSort) => void` |  | Required. Receives the next sort. Sorting the rows is up to you. |
| `TableHead, TableSortHead, TableCell: align` | `"start" \| "end"` | `"start"` | Use end for numbers and actions. |
| `TableCell: label` | `string` |  | Column name shown beside the value in the narrow list. |
| `TableCell: rowHeader` | `boolean` | `false` | Marks the cell that names the row. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to sort buttons, controls in rows and, with narrow="scroll", the scrolling area. |
| Enter, Space | Sorts by the focused header. |
| Arrow left, Arrow right | Scrolls the focused area with narrow="scroll". |

## When to use it

- Several things with the same few facts, to scan or compare.

## When not to use it

- Two or three facts about one thing. Use a description list.
- Editing many cells like a spreadsheet.

## Good to know

- With narrow="list", give every cell a label except the first one and a last cell with actions, which moves to the top corner.
- Use narrow="scroll" when people compare numbers across rows.
- The table has no frame of its own. Wrap it in a bordered box with overflow-hidden when you need one.
- Show an empty and a loading state yourself, outside or in a full-width cell.

## Check after installing

- Press a sortable header twice and confirm that aria-sort changes.
- Narrow the table and confirm that every value is still there.

---

[**Try it live**](https://uihop.com/components/table) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
