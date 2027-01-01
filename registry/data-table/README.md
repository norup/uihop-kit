<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Data table

Find, sort, tick and change thousands of rows. It says exactly what is selected, and what did not work.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/data-table-dark.webp">
  <img alt="Data table, a React component: Find, sort, tick and change thousands of rows. It says exactly what is selected, and what did not work." src="../../.github/assets/components/data-table-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/data-table.json
```

Adds `components/uihop/data-table.tsx`, `components/uihop/table-rules.ts` to your app. Brings along [Button](../button), [Checkbox](../checkbox), [Empty state](../empty-state), [Input](../input), [Load error](../load-error), [Menu](../menu), [Popover](../popover), [Table](../table). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { DataTable, type DataColumn } from "@/components/uihop/data-table"

type Boat = { id: string; name: string; berth: string; length: number }
const columns: DataColumn<Boat>[] = [
  { id: "name", label: "Boat", cell: (boat) => boat.name, sortBy: (boat) => boat.name },
  { id: "berth", label: "Berth", width: 96, cell: (boat) => boat.berth, sortBy: (boat) => boat.berth },
  { id: "length", label: "Length", width: 104, align: "end", cell: (boat) => `${boat.length} m`, sortBy: (boat) => boat.length },
]

export function Boats({ boats, archive }: { boats: Boat[]; archive: (ids: string[]) => Promise<{ failed: { key: string; reason: string }[] }> }) {
  return (
    <DataTable
      label="Boats"
      columns={columns}
      rows={boats}
      rowKey={(boat) => boat.id}
      rowName={(boat) => boat.name}
      searchText={(boat) => `${boat.name} ${boat.berth}`}
      sort={{ column: "name", direction: "ascending" }}
      actions={[{ label: "Archive", onRun: ({ keys }) => archive(keys) }]}
      messages={{ rows: (count, written) => `${written} ${count === 1 ? "boat" : "boats"}` }}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. Names the table for screen readers. |
| `columns` | `DataColumn<T>[]` |  | Required. { id, label, cell, sortBy?, sortable?, align?, width?, hidden? }. The first column names the row and cannot be hidden. Columns without a chosen width share the space down to 128px, then the table scrolls. |
| `rows` | `T[]` |  | Required. All rows, or one page from your server. Keep the array stable between renders. |
| `rowKey, rowName` | `(row) => string` |  | Required. A stable key, and the name used by screen readers. |
| `sort` | `{ column, direction } \| null` |  | The first sort. With onSortChange, the current sort. |
| `onSortChange` | `(sort) => void` |  | Your server sorts. The table then keeps the order of rows. |
| `searchText` | `(row) => string` |  | Shows a search box and searches this text in the browser. |
| `onQueryChange` | `(query) => void` |  | Shows a search box for a server search. Called 250ms after the last letter. |
| `filters` | `ReactNode` |  | Your own filter controls, beside the search box. |
| `conditions, onRemoveCondition` | `{ id, label, found? }[], (id) => void` |  | What your filters are set to. When nothing matches, each can be removed. |
| `page, pageSize, total, onPageChange` | `number, number, number, (page) => void` |  | Pass them when rows is one page. Pages start at 1. total counts all rows that match. |
| `actions` | `DataAction[]` |  | { label, onRun, destructive?, disabledReason? }. Without actions there are no boxes. |
| `selectAllMatching` | `boolean` | `false` | Offers all matching rows on every page. Your actions must handle all. |
| `onSelectionChange` | `(selection) => void` |  | { all: false, keys } or { all: true, except }. |
| `defaultSelected` | `string[]` |  | Keys that are ticked at the start. |
| `rowActions` | `(row) => ReactNode` |  | A menu or button at the end of each row. |
| `loading, error, onRetry` | `boolean, ReactNode, () => Promise` |  | The first load shows grey rows. A failed first load shows the reason. Later both keep the rows on screen. |
| `empty` | `ReactNode` |  | Shown when there are no rows at all. Pass an EmptyState. |
| `defaultLayout, onLayoutChange` | `{ hidden, widths }` |  | Remember hidden columns and widths for a person. |
| `height` | `string` | `"32rem"` | How high it gets before it scrolls inside. Not used for cards. |
| `locale` | `string` | `"en"` | Sorts text and writes numbers. |
| `messages` | `Partial<DataTableMessages>` |  | Replaces any text. Set rows first: it names what is counted. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to the search, the headers, the column widths, one box in the rows and the controls in rows. |
| Arrow up, Arrow down | Moves between the boxes of the rows. |
| Home, End, Page Up, Page Down | Moves to the first or last row, or by a screen. |
| Space | Ticks the row. |
| Shift with an arrow key | Ticks more rows. Shift and a click ticks every row between. |
| Arrow left, Arrow right on a width | Makes a column narrower or wider. |
| Escape | Clears the selection. |

## When to use it

- A list of more than about ten things that people search, sort or change together.

## When not to use it

- A few rows without actions. Use Table.
- Editing cells like a spreadsheet.

## Good to know

- onRun resolves when all worked, resolves with { failed: [{ key, reason }] } when some did not, throws an Error with a readable message when nothing worked, and resolves with null when the person cancelled.
- When input.all is true, keys is empty. Send your current filter and except to the server, and let the server find the rows.
- Set selectAllMatching only when the server can do that.
- Update rows after an action. Rows that are gone leave the selection by themselves.
- Ask for confirmation inside onRun, for example with AlertDialog, and name the count.
- Check permissions for every row on the server.
- Rows are 3.25rem high on wide screens and text is cut there. Do not put tall content in a cell.
- Keep columns outside the component or in useMemo.
- Without paging, only the rows near the view are drawn. The browser's own page search does not find the others.

## Check after installing

- Tick the top box on a page of a larger list. Confirm that the text says this page, and that choosing all is a second press.
- Select rows, search for something else, and confirm that it says how many selected rows are not shown.
- Let some rows of an action fail. Confirm that only those stay selected and each says why.
- Show 5,000 rows, press End in the boxes and confirm that the last row has the focus.
- Make the table narrower than 36rem and confirm that every value of a row is in its card.

---

[**Try it live**](https://uihop.com/components/data-table) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
