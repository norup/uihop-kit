import type { ComponentProps } from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"

/* Below 36rem of its own width, every row becomes a block and every cell a labelled line. */
const list = [
  "@max-xl:block @max-xl:[&>tbody]:block",
  "@max-xl:[&>tbody>tr]:relative @max-xl:[&>tbody>tr]:block @max-xl:[&>tbody>tr]:h-auto @max-xl:[&>tbody>tr]:py-2.5",
  "@max-xl:[&>tbody>tr>*]:flex @max-xl:[&>tbody>tr>*]:min-h-8 @max-xl:[&>tbody>tr>*]:items-center @max-xl:[&>tbody>tr>*]:justify-between @max-xl:[&>tbody>tr>*]:gap-4 @max-xl:[&>tbody>tr>*]:py-1 @max-xl:[&>tbody>tr>*]:whitespace-normal",
  "@max-xl:[&>tbody>tr>[data-label]]:before:shrink-0 @max-xl:[&>tbody>tr>[data-label]]:before:font-normal @max-xl:[&>tbody>tr>[data-label]]:before:text-muted-foreground @max-xl:[&>tbody>tr>[data-label]]:before:content-[attr(data-label)]",
  "@max-xl:[&>tbody>tr>*:first-child:not([data-label])]:pe-14",
  "@max-xl:[&>tbody>tr>*:last-child:not(:first-child):not([data-label])]:absolute @max-xl:[&>tbody>tr>*:last-child:not(:first-child):not([data-label])]:top-1.5 @max-xl:[&>tbody>tr>*:last-child:not(:first-child):not([data-label])]:end-0",
  // The header keeps its sort buttons, because sorting must also work here.
  "@max-xl:[&>thead]:block @max-xl:[&>thead>tr]:flex @max-xl:[&>thead>tr]:h-auto @max-xl:[&>thead>tr]:flex-wrap @max-xl:[&>thead>tr]:gap-x-4 @max-xl:[&>thead>tr]:px-4 @max-xl:[&>thead>tr]:py-1 @max-xl:[&>thead>tr>th]:h-auto @max-xl:[&>thead>tr>th]:px-0 @max-xl:[&>thead>tr>th>button]:flex-row @max-xl:[&>thead>tr>th:not(:has(button))]:sr-only @max-xl:[&>thead:not(:has(button))]:sr-only",
]

export type TableProps = ComponentProps<"table"> & {
  /** What happens in a narrow space: scroll sideways, or show each row as a labelled list. */
  narrow?: "scroll" | "list"
}

/** Roles are written out because `display: block` removes them in some browsers. */
export function Table({ narrow = "scroll", className, "aria-label": label, ...props }: TableProps) {
  const table = (
    <table
      role="table"
      aria-label={label}
      className={cn("w-full border-collapse text-left text-sm rtl:text-right", narrow === "list" && list, className)}
      {...props}
    />
  )
  if (narrow === "list") return <div className="@container relative w-full">{table}</div>
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="relative w-full overflow-x-auto overscroll-x-contain outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {table}
    </div>
  )
}

export function TableHeader(props: ComponentProps<"thead">) {
  return <thead role="rowgroup" {...props} />
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      role="rowgroup"
      className={cn("[&>tr:hover]:bg-muted/50 [&>tr:last-child]:border-b-0", className)}
      {...props}
    />
  )
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr role="row" className={cn("h-13 border-b border-border", className)} {...props} />
}

type Align = {
  /** Use `end` for numbers and actions. */
  align?: "start" | "end"
}

export type TableHeadProps = Omit<ComponentProps<"th">, "align"> & Align

/** A column header. */
export function TableHead({ align = "start", className, ...props }: TableHeadProps) {
  return (
    <th
      role="columnheader"
      scope="col"
      className={cn(
        "h-10 px-4 text-[13px] font-medium whitespace-nowrap text-muted-foreground",
        align === "end" && "text-end",
        className
      )}
      {...props}
    />
  )
}

export type TableSort = { column: string; direction: "ascending" | "descending" }

export type TableSortHeadProps = Omit<TableHeadProps, "aria-sort"> & {
  column: string
  sort: TableSort | null
  /** Receives the next sort. Sort the rows yourself, in the browser or on the server. */
  onSortChange: (sort: TableSort) => void
}

/** A column header that sorts. The first press sorts upwards, the next one turns it around. */
export function TableSortHead({ column, sort, onSortChange, align = "start", children, ...props }: TableSortHeadProps) {
  const direction = sort?.column === column ? sort.direction : undefined
  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown
  return (
    <TableHead align={align} aria-sort={direction ?? "none"} {...props}>
      <button
        type="button"
        onClick={() => onSortChange({ column, direction: direction === "ascending" ? "descending" : "ascending" })}
        className={cn(
          "-mx-1.5 inline-flex h-8 items-center gap-1 rounded-md px-1.5 outline-none focus-visible:outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          direction && "text-foreground",
          align === "end" && "flex-row-reverse"
        )}
      >
        {children}
        <Icon aria-hidden className={cn("size-3.5", !direction && "opacity-60")} strokeWidth={1.75} />
      </button>
    </TableHead>
  )
}

export type TableCellProps = Omit<ComponentProps<"td">, "align"> &
  Align & {
    /** Column name, shown next to the value in the narrow list. Leave it off the first cell and an actions cell. */
    label?: string
    /** Set on the cell that names the row. */
    rowHeader?: boolean
  }

export function TableCell({ align = "start", label, rowHeader = false, className, ...props }: TableCellProps) {
  const Cell = rowHeader ? "th" : "td"
  return (
    <Cell
      role={rowHeader ? "rowheader" : "cell"}
      scope={rowHeader ? "row" : undefined}
      data-label={label}
      className={cn("px-4 py-2 font-normal whitespace-nowrap", align === "end" && "text-end tabular-nums", className)}
      {...props}
    />
  )
}
