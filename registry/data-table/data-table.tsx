"use client"

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsUpDown, CircleAlert, Columns3, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { EmptyState, NoResults, type NoResultsCondition } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { LoadError } from "@/components/ui/load-error"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TableBody, TableCell, TableHead, TableHeader, TableRow, type TableSort } from "@/components/ui/table"
import { filterRows, isSelected, marksOf, nothing, setRows, shareWidth, sortRows, windowOf, type DataSelection, type SortValue } from "./table-rules"
import { cn } from "@/lib/utils"

export type { DataSelection, TableSort }

const english = {
  /** Names what is counted. Replace it: 1 boat, 2,000 boats. It is used in all the texts below. */
  rows: (count: number, written: string) => `${written} ${count === 1 ? "row" : "rows"}`,
  search: "Search",
  columns: "Columns",
  resetColumns: "Reset columns",
  resize: (column: string) => `Width of ${column}`,
  sort: "Sort",
  upwards: "first to last",
  downwards: "last to first",
  /** The box above the ticks. It must say exactly what it ticks. */
  selectAll: (rows: string) => `Select all ${rows}`,
  selectPage: (rows: string) => `Select the ${rows} on this page`,
  selectRow: (row: string) => `Select ${row}`,
  selected: (rows: string) => `${rows} selected`,
  selectedPage: (rows: string) => `${rows} on this page selected`,
  selectedAll: (rows: string) => `Selected: all ${rows} that match, on every page`,
  selectedAllBut: (rows: string, except: string) => `Selected: ${rows}, all that match except ${except}`,
  /** Ticked rows that the search or the page hides. An action includes them. */
  elsewhere: (count: string) => `${count} not shown here`,
  offerAll: (rows: string) => `Select all ${rows} that match`,
  onlySelected: "Show only these",
  everything: "Show everything",
  clear: "Clear selection",
  found: (found: string, all: string) => `${found} of ${all}`,
  page: (from: string, to: string, all: string) => `${from} to ${to} of ${all}`,
  previousPage: "Previous page",
  nextPage: "Next page",
  loading: "Loading",
  loadFailed: "The rows did not load",
  notRefreshed: "This may be out of date. The last update did not load.",
  retry: "Try again",
  empty: "Nothing here yet",
  done: (action: string, rows: string) => `${action}: ${rows} done`,
  /** Some rows worked and some did not. The ones that did not stay selected. */
  partly: (done: string, failed: string) => `${done} done. ${failed} did not work and stay selected.`,
  failed: "That did not work. Nothing was changed.",
}
export type DataTableMessages = typeof english

export type DataColumn<T> = {
  id: string
  label: string
  cell: (row: T) => ReactNode
  /** Makes the column sortable. Return a date as text such as 2027-01-03. Rows without a value come last. */
  sortBy?: (row: T) => SortValue
  /** Makes the column sortable when your server sorts. */
  sortable?: boolean
  /** Use `end` for numbers. */
  align?: "start" | "end"
  /** In pixels at normal text size. The first column takes the space that is left. */
  width?: number
  /** Starts hidden. People can show it. */
  hidden?: boolean
}

export type DataActionResult = { failed: readonly { key: string; reason: string }[] }
/** What an action gets. With `all`, apply your own current filter on the server and leave out `except`. */
export type DataActionInput = { all: boolean; keys: string[]; except: string[]; count: number }
export type DataAction = {
  label: string
  destructive?: boolean
  /** Turns the action off and says why. */
  disabledReason?: string
  /**
   * Resolve when all worked. Resolve with `failed` when some rows did not. Throw an Error with a readable message when
   * nothing worked. Resolve with null when the person cancelled.
   */
  onRun: (input: DataActionInput) => Promise<DataActionResult | null | void>
}

export type DataLayout = { hidden: readonly string[]; widths: Readonly<Record<string, number>> }

export type DataTableProps<T> = {
  /** Names the table for screen readers. */
  label: string
  /** The first column names the row. It cannot be hidden. */
  columns: readonly DataColumn<T>[]
  rows: readonly T[]
  /** A stable key, such as the id. */
  rowKey: (row: T) => string
  /** The name of one row, for screen readers. */
  rowName: (row: T) => string

  /** The sort at the start, or the current sort when you pass `onSortChange`. */
  sort?: TableSort | null
  /** Your server sorts. The table then shows `rows` in the order it gets them. */
  onSortChange?: (sort: TableSort) => void
  /** Local search: the text of a row to search in. Shows the search box. */
  searchText?: (row: T) => string
  /** Your server searches. Shows the search box, and is called 250ms after the last letter. */
  onQueryChange?: (query: string) => void
  /** Your own filters, such as a Select. They stand beside the search box. */
  filters?: ReactNode
  /** What your filters are set to now, so that "no results" can offer to remove each one. */
  conditions?: readonly NoResultsCondition[]
  onRemoveCondition?: (id: string) => void

  /** The current page, from 1. Pass it only when `rows` is one page from your server. */
  page?: number
  pageSize?: number
  /** How many rows match on all pages. */
  total?: number
  onPageChange?: (page: number) => void

  /** What people can do with the ticked rows. Without it there are no boxes to tick. */
  actions?: readonly DataAction[]
  /** Offers "all that match" on every page. Set it only when your actions handle `all`. */
  selectAllMatching?: boolean
  onSelectionChange?: (selection: DataSelection) => void
  /** Keys that are ticked at the start, such as rows from a link. */
  defaultSelected?: readonly string[]
  /** A menu or a button at the end of a row. */
  rowActions?: (row: T) => ReactNode

  loading?: boolean
  /** Why the rows did not load. Rows that are already here stay on screen. */
  error?: ReactNode
  onRetry?: () => Promise<unknown> | void
  /** Shown when there are no rows and nothing narrows the list. Pass an EmptyState with the first step. */
  empty?: ReactNode

  /** Hidden columns and widths from an earlier visit. */
  defaultLayout?: DataLayout
  /** Save this to remember the columns of a person. */
  onLayoutChange?: (layout: DataLayout) => void
  /** The highest the table gets on wide screens before it scrolls inside. */
  height?: string
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<DataTableMessages>
  className?: string
}

const rowRem = 3.25
const boxRem = 3
const actionsRem = 3.75
const minWidth = 72
/** Free columns share what is there down to this width. Then the table scrolls. */
const floor = 128
const chunk = 40

/** Rows to find, compare and change together. Draws only what is near the view, so thousands of rows stay quick. */
export function DataTable<T>(props: DataTableProps<T>) {
  const { label, columns, rows, rowKey, rowName, onSortChange, searchText, onQueryChange, filters, conditions = [], onRemoveCondition, page, pageSize = rows.length, onPageChange, actions = [], selectAllMatching = false, onSelectionChange, defaultSelected, rowActions, loading = false, error, onRetry, empty, defaultLayout, onLayoutChange, height = "32rem", locale = "en", className } = props
  const t = { ...english, ...props.messages }
  const id = useId()
  const number = new Intl.NumberFormat(locale)
  const things = (count: number) => t.rows(count, number.format(count))
  const paged = page !== undefined
  const total = paged ? (props.total ?? rows.length) : rows.length

  /* Which rows, in which order */
  const [ownSort, setOwnSort] = useState(props.sort ?? null)
  const sort = onSortChange ? (props.sort ?? null) : ownSort
  const [query, setQuery] = useState("")
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(wait.current), [])
  const local = !onQueryChange && searchText ? query : ""
  const sortColumn = !onSortChange && sort ? columns.find((column) => column.id === sort.column)?.sortBy : undefined
  const matching = useMemo(() => {
    const found = searchText && local ? filterRows(rows, searchText, local) : rows
    return sortColumn && sort ? sortRows(found, sortColumn, sort.direction, locale) : found
  }, [rows, local, sort?.column, sort?.direction, locale]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Selection */
  const [selection, setSelectionState] = useState<DataSelection>(() => (defaultSelected ? { all: false, keys: defaultSelected } : nothing))
  const [only, setOnly] = useState<ReadonlySet<string> | null>(null)
  const [running, setRunning] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<{ action: DataAction; text: string; bad: boolean; reasons: ReadonlyMap<string, string> } | null>(null)
  const anchor = useRef<number>(-1)
  function setSelection(next: DataSelection) {
    setSelectionState(next)
    onSelectionChange?.(next)
  }

  // "All that match" is about one search. After another search it would mean other rows, so it ends.
  const scope = JSON.stringify([query, conditions.map((one) => [one.id, one.label])])
  const [lastScope, setLastScope] = useState(scope)
  if (scope !== lastScope) {
    setLastScope(scope)
    if (selection.all) setSelectionState(nothing)
  }
  const told = useRef(selection)
  useEffect(() => {
    if (told.current.all && selection === nothing) onSelectionChange?.(nothing)
    told.current = selection
  }, [selection, onSelectionChange])

  const known = useMemo(() => new Set(rows.map(rowKey)), [rows]) // eslint-disable-line react-hooks/exhaustive-deps
  // A row that is gone cannot be selected. On a page, the other rows may simply be on another page.
  const ticked = useMemo(() => new Set(selection.all ? [] : paged ? selection.keys : selection.keys.filter((key) => known.has(key))), [selection, known, paged])
  const has = (key: string) => (selection.all ? isSelected(selection, key) : ticked.has(key))
  const count = selection.all ? total - selection.except.length : ticked.size
  const shown = only ? matching.filter((row) => only.has(rowKey(row))) : matching
  const shownKeys = useMemo(() => shown.map(rowKey), [shown]) // eslint-disable-line react-hooks/exhaustive-deps
  const tickedHere = shownKeys.reduce((sum, key) => sum + (has(key) ? 1 : 0), 0)
  const allHere = shown.length > 0 && tickedHere === shown.length
  const selectable = actions.length > 0 || !!onSelectionChange
  const boxLabel = paged && total > rows.length ? t.selectPage(things(shown.length)) : t.selectAll(things(shown.length))

  function tick(keys: readonly string[], on: boolean) {
    if (running) return
    setOutcome((last) => (last?.bad ? last : null))
    setSelection(setRows(selection.all ? selection : { all: false, keys: [...ticked] }, keys, on))
  }
  function clear() {
    setSelection(nothing)
    setOnly(null)
    setOutcome(null)
  }

  async function run(action: DataAction) {
    if (running) return
    setRunning(action.label)
    setOutcome(null)
    const keys = selection.all ? [] : [...ticked]
    try {
      const result = await action.onRun({ all: selection.all, keys, except: selection.all ? [...selection.except] : [], count })
      if (result === null) return
      const failed = result?.failed ?? []
      setSelection({ all: false, keys: failed.map((one) => one.key) })
      setOnly(null)
      setOutcome({
        action,
        bad: failed.length > 0,
        text: failed.length ? t.partly(things(count - failed.length), number.format(failed.length)) : t.done(action.label, things(count)),
        reasons: new Map(failed.map((one) => [one.key, one.reason])),
      })
    } catch (problem) {
      setOutcome({ action, bad: true, text: problem instanceof Error && problem.message ? problem.message : t.failed, reasons: new Map() })
    } finally {
      setRunning(null)
    }
  }

  /* Columns */
  const [size, setSize] = useState({ narrow: false, view: 512, row: rowRem * 16, space: Infinity })
  const [layout, setLayoutState] = useState<DataLayout>(() => defaultLayout ?? { hidden: columns.filter((column) => column.hidden).map((column) => column.id), widths: {} })
  function setLayout(next: DataLayout) {
    setLayoutState(next)
    onLayoutChange?.(next)
  }
  const visible = columns.filter((column, index) => index === 0 || !layout.hidden.includes(column.id))
  const wish = (column: DataColumn<T>) => layout.widths[column.id] ?? column.width ?? (column === columns[0] ? 220 : 140)
  // A width that somebody chose stays. The other columns share the rest.
  const free = visible.filter((column) => layout.widths[column.id] === undefined)
  const used = visible.reduce((sum, column) => sum + (layout.widths[column.id] ?? 0), 0) + ((selectable ? boxRem : 0) + (rowActions ? actionsRem : 0)) * 16
  const shared = shareWidth(free.map(wish), size.space - used, floor)
  const widthOf = (column: DataColumn<T>) => shared[free.indexOf(column)] ?? wish(column)
  const firstColumn = columns[0]
  // The first column takes the free space until somebody gives it a width.
  const firstIsFree = !firstColumn || layout.widths[firstColumn.id] === undefined
  const tableWidth = `${visible.reduce((sum, column) => sum + widthOf(column), 0) / 16 + (selectable ? boxRem : 0) + (rowActions ? actionsRem : 0)}rem`

  /* What is drawn */
  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const [scroll, setScroll] = useState(0)
  const [cards, setCards] = useState(chunk)
  useEffect(() => {
    const measure = () => {
      if (!root.current || !scroller.current) return
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const next = { narrow: root.current.clientWidth < 36 * rem, view: scroller.current.clientHeight, row: rowRem * rem, space: Math.floor((scroller.current.clientWidth / rem) * 16) }
      setSize((last) => (last.narrow === next.narrow && last.view === next.view && last.row === next.row && last.space === next.space ? last : next))
    }
    const watcher = new ResizeObserver(measure)
    if (root.current) watcher.observe(root.current)
    if (scroller.current) watcher.observe(scroller.current)
    return () => watcher.disconnect()
  }, [])
  const more = size.narrow && cards < shown.length
  useEffect(() => {
    if (!more || !end.current) return
    const watcher = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setCards((last) => last + chunk) }, { rootMargin: "800px" })
    watcher.observe(end.current)
    return () => watcher.disconnect()
  }, [more, cards])
  const { from, to } = size.narrow ? { from: 0, to: Math.min(cards, shown.length) } : windowOf(shown.length, scroll, size.view, size.row)
  const drawn = shown.slice(from, to)

  // Another order or page starts at its top.
  const order = `${sort?.column} ${sort?.direction} ${page} ${scope} ${only ? "only" : ""}`
  const lastOrder = useRef(order)
  useEffect(() => {
    if (lastOrder.current === order) return
    lastOrder.current = order
    anchor.current = -1
    setActive(0)
    if (scroller.current) scroller.current.scrollTop = 0
  }, [order])

  /* Keyboard: one Tab stop for all the boxes. Arrows move between them, also to rows that are not drawn yet. */
  const [active, setActive] = useState(0)
  const at = Math.min(active, Math.max(0, shown.length - 1))
  const wanted = useRef(false)
  const inside = useRef(false)
  useEffect(() => {
    const box = scroller.current?.querySelector<HTMLInputElement>(`tr[data-index="${at}"] input[data-box]`)
    if (wanted.current && box) {
      wanted.current = false
      box.focus({ preventScroll: !size.narrow })
    } else if (inside.current && document.activeElement === document.body) {
      // The focused row was scrolled far away and is no longer drawn. Its table keeps the focus.
      scroller.current?.focus({ preventScroll: true })
    }
  })
  function reveal(index: number) {
    const area = scroller.current
    if (!area || size.narrow) return
    const head = area.querySelector("thead")?.offsetHeight ?? 0
    const top = index * size.row
    if (top < area.scrollTop) area.scrollTop = top
    else if (top + size.row > area.scrollTop + area.clientHeight - head) area.scrollTop = top + size.row - area.clientHeight + head
  }
  function press(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    if (event.key === "Escape" && count && !running && !event.defaultPrevented && scroller.current?.contains(target)) return clear()
    if (!selectable || (target !== scroller.current && !target.matches("input[data-box]"))) return
    const step = Math.max(1, Math.floor(size.view / size.row) - 2)
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: shown.length - 1, PageDown: at + step, PageUp: at - step }[event.key]
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const to = Math.max(0, Math.min(shown.length - 1, next))
    if (event.shiftKey) {
      if (anchor.current < 0) anchor.current = at
      tick(shownKeys.slice(Math.min(at, to), Math.max(at, to) + 1), true)
    }
    wanted.current = true
    if (size.narrow && to >= cards) setCards(to + chunk)
    setActive(to)
    reveal(to)
    setScroll(scroller.current?.scrollTop ?? 0)
  }

  function sortBy(column: string, direction?: TableSort["direction"]) {
    const next: TableSort = { column, direction: direction ?? (sort?.column === column && sort.direction === "ascending" ? "descending" : "ascending") }
    if (onSortChange) onSortChange(next)
    else setOwnSort(next)
  }
  const canSort = (column: DataColumn<T>) => (onSortChange ? !!(column.sortable || column.sortBy) : !!column.sortBy)

  function search(text: string) {
    setQuery(text)
    setOnly(null)
    clearTimeout(wait.current)
    if (onQueryChange) wait.current = setTimeout(() => onQueryChange(text.trim()), 250)
  }

  const firstLoad = loading && rows.length === 0
  const broken = !!error && rows.length === 0 && !loading
  const searched: NoResultsCondition[] = [...(query.trim() ? [{ id: "\u0000query", label: `“${query.trim()}”` }] : []), ...conditions]
  const none = !firstLoad && !broken && shown.length === 0
  const wrapped = !firstLoad && (broken || none)
  const tools = !!searchText || !!onQueryChange || !!filters
  const sortables = visible.filter(canSort)
  const marks = useMemo(() => (size.narrow || shown.length * size.row <= size.view ? [] : marksOf(shownKeys.flatMap((key, index) => (has(key) ? [index] : [])))), [shownKeys, selection, ticked, size]) // eslint-disable-line react-hooks/exhaustive-deps
  const badMarks = useMemo(() => (marks.length && outcome?.reasons.size ? marksOf(shownKeys.flatMap((key, index) => (outcome.reasons.has(key) ? [index] : []))) : []), [marks, outcome, shownKeys])
  const span = visible.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0) + (firstIsFree ? 0 : 1)
  const spacer = (rowsHigh: number) => rowsHigh > 0 && <tr aria-hidden className="@max-xl/data:hidden"><td colSpan={span} style={{ height: rowsHigh * size.row }} /></tr>
  const pages = paged ? Math.max(1, Math.ceil(total / Math.max(1, pageSize))) : 1

  return (
    <div ref={root} className={cn("@container/data w-full min-w-0 text-foreground", className)}>
      {(tools || columns.length > 2) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {(searchText || onQueryChange) && (
            <Input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(event) => search(event.target.value)}
              start={<Search aria-hidden />}
              className="min-w-40 flex-1 @xl/data:max-w-xs [&_input::-webkit-search-cancel-button]:appearance-none"
              end={query && <button type="button" aria-label={t.everything} onClick={() => search("")} className="grid size-7 place-items-center rounded-md outline-none focus-visible:outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden /></button>}
            />
          )}
          {filters}
          <div className="ms-auto flex flex-wrap justify-end gap-2">
            {sortables.length > 0 && (
              <Menu>
                <MenuTrigger render={<Button variant="secondary" size={tools ? "md" : "sm"} className="@xl/data:hidden"><ArrowUpDown aria-hidden />{t.sort}</Button>} />
                <MenuContent className="max-h-80">
                  {sortables.flatMap((column) => (["ascending", "descending"] as const).map((direction) => {
                    const on = sort?.column === column.id && sort.direction === direction
                    return <MenuItem key={column.id + direction} aria-current={on || undefined} icon={direction === "ascending" ? <ArrowUp /> : <ArrowDown />} className={cn(on && "font-semibold")} onClick={() => sortBy(column.id, direction)}>{column.label}<span className="sr-only">, {direction === "ascending" ? t.upwards : t.downwards}</span></MenuItem>
                  }))}
                </MenuContent>
              </Menu>
            )}
            {columns.length > 2 && (
              <Popover>
                <PopoverTrigger render={<Button variant="secondary" size={tools ? "md" : "sm"}><Columns3 aria-hidden />{t.columns}{visible.length < columns.length && <span className="text-muted-foreground tabular-nums">{number.format(visible.length)}/{number.format(columns.length)}</span>}</Button>} />
                <PopoverContent title={t.columns} hideTitle align="end" className="w-56">
                  <div className="grid gap-3">
                    {columns.slice(1).map((column) => (
                      <Checkbox key={column.id} label={column.label} checked={!layout.hidden.includes(column.id)} onCheckedChange={(on) => setLayout({ ...layout, hidden: on ? layout.hidden.filter((one) => one !== column.id) : [...layout.hidden, column.id] })} />
                    ))}
                    <Button variant="ghost" size="sm" className="-mx-1 justify-self-start" onClick={() => setLayout({ hidden: columns.filter((column) => column.hidden).map((column) => column.id), widths: {} })}>{t.resetColumns}</Button>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      )}

      {!!error && rows.length > 0 && (
        <div role="alert" className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <CircleAlert aria-hidden className="size-4 shrink-0 stroke-[1.75] text-destructive" />
          <span className="min-w-0 flex-[1_1_12rem] @xl/data:flex-none">{t.notRefreshed}</span>
          {onRetry && <Button variant="secondary" size="sm" pending={loading} onClick={() => void onRetry()}>{t.retry}</Button>}
        </div>
      )}

      {broken && <LoadError title={t.loadFailed} description={error} onRetry={() => onRetry?.()} retryLabel={t.retry} />}
      {none && (only ? <EmptyState title={t.empty} /> : searched.length ? (
        <NoResults
          conditions={searched}
          onRemove={(one) => (one === "\u0000query" ? search("") : onRemoveCondition?.(one))}
          onClear={() => { search(""); for (const one of conditions) onRemoveCondition?.(one.id) }}
        />
      ) : (empty ?? <EmptyState title={t.empty} />))}

      <div hidden={wrapped} className="overflow-clip rounded-xl border border-border bg-card">
        {selectable && (
          <div className="border-b border-border px-4 py-3 @xl/data:hidden">
            <Checkbox label={boxLabel} checked={allHere} indeterminate={tickedHere > 0 && !allHere} disabled={firstLoad} onCheckedChange={() => tick(shownKeys, !allHere)} />
          </div>
        )}
        <div className="relative">
          <div
            ref={scroller}
            role="region"
            aria-label={label}
            tabIndex={0}
            onScroll={(event) => { if (!size.narrow) { const top = event.currentTarget.scrollTop; setScroll((last) => (windowOf(shown.length, last, size.view, size.row).from === windowOf(shown.length, top, size.view, size.row).from ? last : top)) } }}
            onKeyDown={press}
            onFocus={() => { inside.current = true }}
            onBlur={(event) => { if (event.relatedTarget) inside.current = false }}
            style={{ "--height": height, "--table": tableWidth } as CSSProperties}
            className={cn("relative outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] @xl/data:max-h-(--height) @xl/data:overflow-auto @xl/data:overscroll-x-contain", marks.length > 0 && "@xl/data:me-3")}
          >
            <table role="table" aria-label={label} aria-busy={loading || undefined} aria-rowcount={paged ? total + 1 : shown.length + 1} className="block w-full border-separate border-spacing-0 text-start text-sm @xl/data:table @xl/data:w-(--table) @xl/data:min-w-full @xl/data:table-fixed">
              <colgroup className="@max-xl/data:hidden">
                {selectable && <col style={{ width: `${boxRem}rem` }} />}
                {visible.map((column) => <col key={column.id} style={column === firstColumn && firstIsFree ? undefined : { width: `${widthOf(column) / 16}rem` }} />)}
                {rowActions && <col style={{ width: `${actionsRem}rem` }} />}
                {!firstIsFree && <col />}
              </colgroup>
              <TableHeader className="sticky top-0 z-20 @max-xl/data:hidden">
                <TableRow aria-rowindex={1} className="h-11">
                  {selectable && (
                    <TableHead className={headCell}>
                      <span className="flex"><Checkbox aria-label={boxLabel} checked={allHere} indeterminate={tickedHere > 0 && !allHere} disabled={firstLoad} onCheckedChange={() => tick(shownKeys, !allHere)} /></span>
                    </TableHead>
                  )}
                  {visible.map((column) => {
                    const direction = sort?.column === column.id ? sort.direction : undefined
                    const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown
                    return (
                      <TableHead key={column.id} align={column.align} aria-sort={canSort(column) ? (direction ?? "none") : undefined} className={cn(headCell, "text-start", column.align === "end" && "text-end")}>
                        {canSort(column) ? (
                          <button type="button" onClick={() => sortBy(column.id)} className={cn("-mx-1.5 inline-flex h-8 max-w-[calc(100%+0.75rem)] items-center gap-1 rounded-md px-1.5 outline-none focus-visible:outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", direction && "text-foreground", column.align === "end" && "flex-row-reverse")}>
                            <span className="truncate">{column.label}</span>
                            <Icon aria-hidden className={cn("size-3.5 shrink-0", !direction && "opacity-60")} strokeWidth={1.75} />
                          </button>
                        ) : <span className="block truncate">{column.label}</span>}
                        <Resizer
                          label={t.resize(column.label)}
                          width={widthOf(column)}
                          onWidth={(width) => setLayout({ ...layout, widths: { ...layout.widths, [column.id]: width } })}
                          onReset={() => { const { [column.id]: _, ...widths } = layout.widths; setLayout({ ...layout, widths }) }}
                        />
                      </TableHead>
                    )
                  })}
                  {rowActions && <TableHead className={headCell} aria-hidden />}
                  {!firstIsFree && <TableHead className={headCell} aria-hidden />}
                </TableRow>
              </TableHeader>
              <TableBody className={cn("block transition-opacity @xl/data:table-row-group", loading && !firstLoad && "opacity-60 delay-300")}>
                {firstLoad && Array.from({ length: Math.min(8, pageSize || 8) }, (_, row) => (
                  <TableRow key={row} className={cn(rowBox, "@max-xl/data:min-h-32")}>
                    {selectable && <TableCell className={boxCell}><span className="block size-[18px] rounded-[5px] bg-muted" /></TableCell>}
                    {visible.map((column, index) => (
                      <TableCell key={column.id} className={cn(bodyCell, index === 0 ? cn(nameCell, selectable && "@max-xl/data:ps-12") : valueCell)}>
                        <span className={cn("block h-3 animate-pulse rounded bg-muted motion-reduce:animate-none", column.align === "end" && "ms-auto")} style={{ width: `${[62, 45, 74, 53][(row + index) % 4]}%` }} />
                      </TableCell>
                    ))}
                    {rowActions && <TableCell className={cn(bodyCell, "@max-xl/data:hidden")} />}
                    {!firstIsFree && <TableCell className={cn(bodyCell, "@max-xl/data:hidden")} />}
                  </TableRow>
                ))}
                {!firstLoad && spacer(from)}
                {!firstLoad && drawn.map((row, place) => {
                  const index = from + place
                  const key = shownKeys[index] ?? rowKey(row)
                  const on = selectable && has(key)
                  const reason = outcome?.reasons.get(key)
                  return (
                    <TableRow key={key} data-index={index} aria-rowindex={(paged ? ((page ?? 1) - 1) * pageSize : 0) + index + 2} aria-selected={selectable ? on : undefined} className={cn(rowBox, on && "bg-primary/10 hover:bg-primary/15!")}>
                      {selectable && (
                        <TableCell className={boxCell}>
                          <span className="flex">
                            <Checkbox
                              data-box=""
                              aria-label={t.selectRow(rowName(row))}
                              checked={on}
                              tabIndex={index === at ? 0 : -1}
                              onFocus={() => setActive(index)}
                              onClick={(event) => {
                                // Shift takes every row between this one and the last one.
                                if (event.shiftKey && anchor.current >= 0) tick(shownKeys.slice(Math.min(anchor.current, index), Math.max(anchor.current, index) + 1), !on)
                                else tick([key], !on)
                                anchor.current = index
                              }}
                              onChange={() => {}}
                            />
                          </span>
                        </TableCell>
                      )}
                      {visible.map((column, position) => position === 0 ? (
                        <TableCell key={column.id} rowHeader className={cn(bodyCell, nameCell, selectable && "@max-xl/data:ps-12", rowActions && "@max-xl/data:pe-14")}>
                          <div className="font-medium @xl/data:truncate">{column.cell(row)}</div>
                          {reason && <div className="text-xs leading-4 text-destructive @xl/data:truncate" title={reason}>{reason}</div>}
                        </TableCell>
                      ) : (
                        <TableCell key={column.id} align={column.align} className={cn(bodyCell, valueCell, column.align === "end" && "text-end")}>
                          <span aria-hidden className="shrink-0 text-muted-foreground @xl/data:hidden">{column.label}</span>
                          <div className="min-w-0 @max-xl/data:text-end @max-xl/data:[overflow-wrap:anywhere] @xl/data:truncate">{column.cell(row)}</div>
                        </TableCell>
                      ))}
                      {rowActions && <TableCell className={cn(bodyCell, "px-2 text-end @max-xl/data:absolute @max-xl/data:end-1 @max-xl/data:top-0.5 @max-xl/data:py-1")}>{rowActions(row)}</TableCell>}
                      {!firstIsFree && <TableCell aria-hidden className={cn(bodyCell, "@max-xl/data:hidden")} />}
                    </TableRow>
                  )
                })}
                {!firstLoad && spacer(shown.length - to)}
              </TableBody>
            </table>
            {more && <div ref={end} className="h-px" />}
          </div>
          {marks.length > 0 && <Rail count={shown.length} marks={marks} bad={badMarks} onGo={(index) => { if (scroller.current) scroller.current.scrollTop = Math.max(0, index * size.row - size.view / 3) }} />}
        </div>
        <span role="status" className="sr-only">{firstLoad ? t.loading : ""}</span>
        {!firstLoad && (
          <div className={cn("relative -mt-px border-t border-border bg-card", (count > 0 || outcome) && "sticky bottom-0 z-30")}>
            {(count > 0 || outcome) && (
              <div className="px-4 py-2.5">
                <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
                  <div role="status" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    {outcome && (
                      <span className={cn("inline-flex min-w-0 gap-1.5 font-medium", outcome.bad && "text-destructive")}>
                        {outcome.bad && <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" />}
                        <span className="min-w-0">{outcome.text}</span>
                      </span>
                    )}
                    {count > 0 && !outcome?.reasons.size && (
                      <span className="font-medium tabular-nums">
                        {selection.all ? (selection.except.length ? t.selectedAllBut(things(count), number.format(selection.except.length)) : t.selectedAll(things(count)))
                          : paged && total > rows.length && allHere && count === shown.length ? t.selectedPage(things(count)) : t.selected(things(count))}
                      </span>
                    )}
                    {!selection.all && count > tickedHere && <span className="text-muted-foreground tabular-nums">{t.elsewhere(number.format(count - tickedHere))}</span>}
                  </div>
                  {count > 0 && (
                    <div className="flex flex-wrap items-center gap-2 @max-xl/data:contents">
                      <div className="flex flex-wrap gap-2 @max-xl/data:order-last @max-xl/data:w-full">
                      {actions.map((action, place) => {
                        const again = outcome?.bad && outcome.action.label === action.label
                        return (
                          <Button key={action.label} size="sm" variant="secondary" pending={running === action.label} aria-disabled={(!!running && running !== action.label) || !!action.disabledReason || undefined} title={action.disabledReason} aria-describedby={action.disabledReason ? `${id}-why-${place}` : undefined} onClick={() => { if (!action.disabledReason) void run(action) }} className={cn("aria-disabled:opacity-60 aria-busy:opacity-100 pointer-coarse:h-10", action.destructive && "text-destructive")}>
                            {again ? `${t.retry}: ${action.label}` : action.label}
                            {action.disabledReason && <span id={`${id}-why-${place}`} className="sr-only">{action.disabledReason}</span>}
                          </Button>
                        )
                      })}
                      </div>
                      <Button size="icon-sm" variant="ghost" aria-label={t.clear} onClick={() => { if (!running) { clear(); scroller.current?.focus({ preventScroll: true }) } }} className="pointer-coarse:size-10"><X aria-hidden /></Button>
                    </div>
                  )}
                </div>
                {count > 0 && !running && (
                  <div className="flex flex-wrap gap-x-4 empty:hidden">
                    {selectAllMatching && paged && !selection.all && allHere && total > rows.length && <button type="button" onClick={() => setSelection({ all: true, except: [] })} className={linkKey}>{t.offerAll(things(total))}</button>}
                    {!paged && (only || count > tickedHere || (count < shown.length && shown.length > 10)) && <button type="button" onClick={() => { if (query) search(""); setOnly(only ? null : new Set(ticked)) }} className={linkKey}>{only ? t.everything : t.onlySelected}</button>}
                  </div>
                )}
              </div>
            )}
            {paged ? (
              <div className={cn("flex min-h-13 flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-sm", (count > 0 || outcome) && "border-t border-border")}>
                <span className="text-muted-foreground tabular-nums">{t.page(number.format((page - 1) * pageSize + 1), number.format(Math.min(total, page * pageSize)), things(total))}</span>
                <span className="flex gap-1">
                  <Button variant="ghost" size="icon" aria-label={t.previousPage} disabled={page <= 1} onClick={() => onPageChange?.(page - 1)}><ChevronLeft aria-hidden className="rtl:-scale-x-100" /></Button>
                  <Button variant="ghost" size="icon" aria-label={t.nextPage} disabled={page >= pages} onClick={() => onPageChange?.(page + 1)}><ChevronRight aria-hidden className="rtl:-scale-x-100" /></Button>
                </span>
              </div>
            ) : count === 0 && !outcome && (
              <p role="status" className="px-4 py-3 text-sm text-muted-foreground tabular-nums">{shown.length < rows.length ? t.found(number.format(shown.length), things(rows.length)) : things(rows.length)}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const linkKey = "min-h-8 text-start text-sm font-medium underline decoration-border decoration-2 underline-offset-4 outline-none focus-visible:outline-hidden hover:decoration-foreground focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
const headCell = "relative border-b border-border bg-card"
/* Below 36rem of its own width every row is a card: the name on top, then a line for each value. */
const rowBox = "relative border-0 @max-xl/data:block @max-xl/data:h-auto @max-xl/data:border-b @max-xl/data:py-2.5"
// No vertical padding on wide screens: a button in a cell must not make its row higher than the others.
const bodyCell = "min-w-0 @xl/data:border-b @xl/data:py-0 @xl/data:border-border @max-xl/data:whitespace-normal"
const boxCell = "@max-xl/data:absolute @max-xl/data:start-0 @max-xl/data:top-2 @xl/data:border-b @xl/data:border-border"
const nameCell = "text-start @max-xl/data:block @max-xl/data:py-1 @max-xl/data:text-base"
const valueCell = "@max-xl/data:flex @max-xl/data:justify-between @max-xl/data:gap-4 @max-xl/data:py-1"

/** Shows where the ticked rows are in a long list, and which of them did not work. Press a mark to go there. */
function Rail({ count, marks, bad, onGo }: { count: number; marks: { from: number; to: number }[]; bad: { from: number; to: number }[]; onGo: (index: number) => void }) {
  return (
    <div
      aria-hidden
      data-rail=""
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const place = ((event.clientY - box.top) / box.height) * count
        const nearest = (bad.length ? bad : marks).reduce((best, mark) => (Math.abs(mark.from - place) < Math.abs(best - place) ? mark.from : best), Infinity)
        if (Number.isFinite(nearest)) onGo(nearest)
      }}
      className="absolute inset-y-0 end-0 w-3 cursor-pointer border-s border-border bg-muted/60 @max-xl/data:hidden"
    >
      {[marks, bad].map((list, kind) => list.map((mark) => (
        <span key={`${kind}-${mark.from}`} className={cn("absolute inset-x-0.5 min-h-[3px] rounded-[1px]", kind ? "bg-destructive" : "bg-primary")} style={{ top: `${(mark.from / count) * 100}%`, height: `${((mark.to - mark.from) / count) * 100}%` }} />
      )))}
    </div>
  )
}

/** The line between two headers. Drag it, use the arrow keys, or press it twice for the first width. */
function Resizer({ label, width, onWidth, onReset }: { label: string; width: number; onWidth: (width: number) => void; onReset: () => void }) {
  const from = useRef<{ x: number; width: number; turn: number } | null>(null)
  const limit = (next: number) => Math.round(Math.min(800, Math.max(minWidth, next)))
  const turnOf = (element: Element) => (getComputedStyle(element).direction === "rtl" ? -1 : 1)
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={minWidth}
      aria-valuemax={800}
      tabIndex={0}
      onPointerDown={(event: PointerEvent<HTMLSpanElement>) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        // The first column may be wider than its number, because it takes the free space.
        const seen = (event.currentTarget.parentElement?.offsetWidth ?? width) / (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16)
        from.current = { x: event.clientX, width: seen, turn: turnOf(event.currentTarget) }
      }}
      onPointerMove={(event) => { if (from.current) onWidth(limit(from.current.width + (event.clientX - from.current.x) * from.current.turn)) }}
      onPointerUp={() => { from.current = null }}
      onPointerCancel={() => { from.current = null }}
      onDoubleClick={onReset}
      onKeyDown={(event) => {
        const step = { ArrowRight: 16, ArrowLeft: -16 }[event.key]
        if (!step) return
        event.preventDefault()
        event.stopPropagation()
        onWidth(limit(width + step * turnOf(event.currentTarget)))
      }}
      className="absolute inset-y-0 end-0 z-10 flex w-3 cursor-col-resize touch-none justify-end py-3 outline-none after:w-px after:bg-border hover:after:w-0.5 hover:after:bg-foreground focus-visible:after:w-1 focus-visible:after:bg-ring active:after:w-0.5 active:after:bg-foreground"
    />
  )
}
