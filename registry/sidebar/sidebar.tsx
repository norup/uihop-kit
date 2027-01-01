"use client"

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Check, ChevronDown, ChevronsUpDown, PanelLeft, X } from "lucide-react"

import { Menu, MenuContent, MenuGroup, MenuItem, MenuLinkItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const english = {
  nav: "Main",
  openMenu: "Open navigation",
  closeMenu: "Close navigation",
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
  skip: "Skip to content",
  /** Read after the name of a page, such as "Messages, 3 new". */
  waiting: (count: string) => `${count} new`,
  waitingSomewhere: "Something new",
  containsCurrent: "contains this page",
  workspaces: "Workspaces",
  currentWorkspace: "current",
  opening: (name: string) => `Opening ${name}…`,
  openFailed: (name: string) => `${name} did not open. Please try again.`,
}

export type SidebarLink = {
  label: string
  href: string
  /** A 16px icon. Collapsed, a page without one shows its first letter. */
  icon?: ReactNode
  count?: number
  /** The count asks for something, such as unread messages. It then stays visible as a dot when collapsed. */
  waiting?: boolean
}
export type SidebarBranch = { label: string; icon?: ReactNode; items: readonly SidebarLink[] }
export type SidebarSection = { label?: string; items: readonly (SidebarLink | SidebarBranch)[] }
export type SidebarWorkspace = { id: string; name: string; /** Such as "Viewer" or a plan. */ detail?: string }

/** Everything your link needs. `<Link {...props} />` is enough. */
export type SidebarLinkProps = ComponentProps<"a"> & { href: string }

export type SidebarProps = {
  sections: readonly SidebarSection[]
  /** The path of this page, such as `usePathname()` in Next.js. The longest matching `href` is the current one. */
  path: string
  /** Use your router link: `(props) => <Link {...props} />`. */
  renderLink?: (props: SidebarLinkProps) => ReactElement
  /** With one workspace its name is shown. With several it becomes a menu. */
  workspaces: readonly SidebarWorkspace[]
  workspace: string
  /** Return the promise, so that a slow or failed change is shown. */
  onWorkspaceChange?: (id: string) => unknown
  /** More items at the end of the workspace menu, such as "Add a workspace". */
  workspaceMenu?: ReactNode
  /** Always visible at the bottom, such as the account. */
  footer?: ReactNode | ((collapsed: boolean) => ReactNode)
  /** Icons only, from 768px up. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** The `id` of your main element. Adds a link for keyboard users that skips the navigation. */
  contentId?: string
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const isBranch = (item: SidebarLink | SidebarBranch): item is SidebarBranch => "items" in item

/** "/boats/12" belongs to "/boats", but "/boats-for-sale" does not. */
function findCurrent(sections: readonly SidebarSection[], path: string) {
  const here = path.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/"
  let best: SidebarLink | undefined
  for (const link of sections.flatMap((section) => section.items.flatMap((item) => (isBranch(item) ? item.items : [item])))) {
    const href = link.href.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/"
    if ((here === href || (href !== "/" && here.startsWith(`${href}/`))) && (!best || href.length > best.href.length)) best = link
  }
  return best
}

const row =
  "relative flex min-h-9 w-full min-w-0 items-center gap-x-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm leading-5 text-foreground select-none hover:bg-foreground/6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rtl:text-right pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"
// The page you are on is a key that stays down.
const down =
  "bg-primary font-medium text-primary-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black),0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] hover:bg-primary"
const square = "mx-auto w-10 justify-center px-0 pointer-coarse:w-11"

type NavProps = Pick<SidebarProps, "sections" | "locale"> & {
  current?: SidebarLink
  collapsed: boolean
  t: typeof english
  link: (props: SidebarLinkProps) => ReactElement
}

/** Passes on what a tooltip or menu adds, such as its events and ref. */
function NavLink({ link, ...props }: SidebarLinkProps & { link: NavProps["link"] }) {
  return link(props)
}

function Glyph({ icon, label }: { icon?: ReactNode; label: string }) {
  return <span aria-hidden className="grid size-5 shrink-0 place-items-center font-medium">{icon ?? [...label][0]}</span>
}

const Dot = ({ className }: { className?: string }) => <span aria-hidden className={cn("absolute size-2 rounded-full bg-foreground ring-2 ring-background", className)} />

function Page({ item, inside, current, collapsed, locale, t, link }: NavProps & { item: SidebarLink; inside?: boolean }) {
  const here = item === current
  const count = item.count ? new Intl.NumberFormat(locale).format(item.count) : ""
  const content = (
    <NavLink link={link} href={item.href} aria-current={here ? "page" : undefined} className={cn(row, "flex-wrap", collapsed && square, inside && "ps-10", here && down)}>
      {(!inside || item.icon) && <Glyph icon={item.icon} label={item.label} />}
      {/* With very large text the count moves below the name. */}
      <span className={collapsed ? "sr-only" : "min-w-0 grow shrink basis-16 [overflow-wrap:anywhere]"}>{item.label}</span>
      {count && (
        <>
          <span className="sr-only">, {item.waiting ? t.waiting(count) : count}</span>
          {!collapsed && (
            <span aria-hidden className={cn("ms-auto shrink-0 text-[0.8125rem] tabular-nums", item.waiting ? "min-w-5 rounded-[5px] bg-foreground px-1 text-center font-medium text-background" : here ? "" : "text-muted-foreground")}>{count}</span>
          )}
          {collapsed && item.waiting && <Dot className="end-1.5 top-1.5" />}
        </>
      )}
    </NavLink>
  )
  return collapsed ? <Tooltip side="inline-end" delay={150} content={count ? `${item.label}, ${item.waiting ? t.waiting(count) : count}` : item.label}>{content}</Tooltip> : content
}

function Branch({ item, ...nav }: NavProps & { item: SidebarBranch }) {
  const { current, collapsed, link, t } = nav
  const id = useId()
  const inside = item.items.includes(current as SidebarLink)
  const waiting = item.items.some((one) => one.waiting && one.count)
  const [chosen, setChosen] = useState<boolean>()
  const open = chosen ?? inside
  const name = (
    <>
      <Glyph icon={item.icon} label={item.label} />
      <span className={collapsed ? "sr-only" : "min-w-0 flex-1 [overflow-wrap:anywhere]"}>{item.label}</span>
      {(collapsed || !open) && inside && <span className="sr-only">, {t.containsCurrent}</span>}
      {(collapsed || !open) && waiting && <><Dot className={collapsed ? "end-1.5 top-1.5" : "end-9"} /><span className="sr-only">, {t.waitingSomewhere}</span></>}
    </>
  )
  // The closed group holds the key, so the place is never lost.
  const holds = "bg-primary/25 font-medium shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black)] hover:bg-primary/35"

  if (collapsed)
    return (
      <Menu>
        <MenuTrigger render={<button type="button" className={cn(row, square, "aria-expanded:bg-foreground/6", inside && holds)}>{name}</button>} />
        <MenuContent side="inline-end" align="start">
          <MenuGroup label={item.label}>
            {item.items.map((one) => (
              <MenuLinkItem key={one.href} aria-current={one === current ? "page" : undefined} className={cn(one === current && "font-medium")} render={(props) => link({ ...props, href: one.href })}>
                <span className="min-w-0 flex-1">{one.label}</span>
                {one.count ? <span className="tabular-nums">{new Intl.NumberFormat(nav.locale).format(one.count)}{one.waiting && <span className="sr-only"> {t.waitingSomewhere}</span>}</span> : null}
                {one === current && <Check aria-hidden />}
              </MenuLinkItem>
            ))}
          </MenuGroup>
        </MenuContent>
      </Menu>
    )
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setChosen(!open)} className={cn(row, !open && inside && holds)}>
        {name}
        <ChevronDown aria-hidden className={cn("transition-transform duration-150 motion-reduce:transition-none", !open && "-rotate-90 rtl:rotate-90")} />
      </button>
      {open && (
        <ul id={id} className="mt-0.5 grid gap-0.5">
          {item.items.map((one) => <li key={one.href}><Page {...nav} item={one} inside /></li>)}
        </ul>
      )}
    </>
  )
}

function Nav(props: NavProps) {
  const id = useId()
  return (
    <nav aria-label={props.t.nav} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain py-2", props.collapsed ? "px-2" : "px-3")}>
      {props.sections.map((section, index) => (
        <div key={section.label ?? index} className={cn(index > 0 && (props.collapsed ? "mt-2 border-t border-border pt-2" : "mt-5"))}>
          {section.label && <h2 id={`${id}-${index}`} className={props.collapsed ? "sr-only" : "px-2.5 pb-1.5 text-[0.8125rem] leading-5 text-muted-foreground"}>{section.label}</h2>}
          <ul aria-labelledby={section.label ? `${id}-${index}` : undefined} className="grid gap-0.5">
            {section.items.map((item) => <li key={isBranch(item) ? item.label : item.href}>{isBranch(item) ? <Branch {...props} item={item} /> : <Page {...props} item={item} />}</li>)}
          </ul>
        </div>
      ))}
    </nav>
  )
}

type SwitcherProps = Pick<SidebarProps, "workspaces" | "workspace" | "workspaceMenu"> & { collapsed: boolean; going?: SidebarWorkspace; failed?: SidebarWorkspace; forget: () => void; change: (to: SidebarWorkspace) => void; t: typeof english }

function Workspace({ workspaces, workspace, workspaceMenu, collapsed, going, failed, forget, change, t }: SwitcherProps) {
  const now = workspaces.find((one) => one.id === workspace)
  const name = now?.name ?? ""
  const shown = going?.name ?? name
  const face = (
    <>
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-foreground text-sm font-semibold text-background">
        {going ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" /> : [...shown][0]?.toUpperCase()}
      </span>
      <span className={collapsed ? "sr-only" : "line-clamp-2 min-w-0 flex-1 font-semibold tracking-tight [overflow-wrap:anywhere]"}>{going ? t.opening(shown) : shown}</span>
    </>
  )
  return (
    <div className={cn("min-w-0", !collapsed && "grow shrink basis-36")}>
      {workspaces.length > 1 || workspaceMenu ? (
        <Menu onOpenChange={(open) => { if (open) forget() }}>
          <MenuTrigger render={<button type="button" aria-busy={going ? true : undefined} className={cn(row, "min-h-11 px-2", collapsed && square, "aria-expanded:bg-foreground/6")}>{face}{!collapsed && <ChevronsUpDown aria-hidden className="text-muted-foreground" />}</button>} />
          <MenuContent align="start" className="w-64">
            <MenuGroup label={t.workspaces}>
              {workspaces.map((one) => (
                <MenuItem key={one.id} disabled={Boolean(going)} onClick={() => change(one)}>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    {one.name}
                    {one.detail && <span className="block text-[0.8125rem] text-muted-foreground">{one.detail}</span>}
                  </span>
                  {one.id === workspace && <><Check aria-hidden /><span className="sr-only">{t.currentWorkspace}</span></>}
                </MenuItem>
              ))}
            </MenuGroup>
            {workspaceMenu && <><MenuSeparator />{workspaceMenu}</>}
          </MenuContent>
        </Menu>
      ) : (
        <div className={cn("flex min-h-11 items-center gap-2.5 px-2 text-sm leading-5", collapsed && "justify-center px-0")}>{face}</div>
      )}
      <p role="alert" className={cn("text-[0.8125rem] leading-[1.125rem] text-destructive", failed && (collapsed ? "absolute start-full top-3 z-40 ms-2 w-56 rounded-lg border border-border bg-popover px-3 py-2.5 shadow-lg" : "px-2 pt-1 pb-2"))}>{failed && t.openFailed(failed.name)}</p>
    </div>
  )
}

const iconButton =
  "relative grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11 [&_svg]:size-4 [&_svg]:stroke-[1.75]"

/** A column from 768px up. Below that, a bar with the name of the page and a menu button. Put it before your main element. */
export function Sidebar({
  sections,
  path,
  renderLink = (props) => <a {...props} />,
  workspaces,
  workspace,
  onWorkspaceChange,
  workspaceMenu,
  footer,
  collapsed: given,
  defaultCollapsed = false,
  onCollapsedChange,
  contentId,
  locale = "en",
  messages,
  className,
}: SidebarProps) {
  const t = { ...english, ...messages }
  const [own, setOwn] = useState(defaultCollapsed)
  const collapsed = given ?? own
  const [open, setOpen] = useState(false)
  const [going, setGoing] = useState<SidebarWorkspace>()
  const [failed, setFailed] = useState<SidebarWorkspace>()
  const busy = useRef(false)
  const current = findCurrent(sections, path)
  const parent = sections.flatMap((section) => section.items).find((item) => isBranch(item) && item.items.includes(current as SidebarLink))
  const waiting = sections.some((section) => section.items.some((item) => (isBranch(item) ? item.items : [item]).some((one) => one.waiting && one.count)))

  // A turned tablet or a wider window hides the phone menu. Left open, it would still lock the page.
  useEffect(() => {
    if (!open) return
    const wide = window.matchMedia("(min-width: 48rem)")
    const close = () => { if (wide.matches) setOpen(false) }
    wide.addEventListener("change", close)
    return () => wide.removeEventListener("change", close)
  }, [open])

  async function change(to: SidebarWorkspace) {
    if (busy.current || to.id === workspace) return
    busy.current = true
    setFailed(undefined)
    setGoing(to)
    try {
      await onWorkspaceChange?.(to.id)
      setOpen(false)
    } catch {
      setFailed(to)
    } finally {
      busy.current = false
      setGoing(undefined)
    }
  }

  const nav = { sections, current, locale, t }
  const switcher = { workspaces, workspace, workspaceMenu, going, failed, forget: () => setFailed(undefined), change, t }
  return (
    <>
      {contentId && (
        <a href={`#${contentId}`} className="fixed start-3 top-3 z-50 -translate-y-20 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background outline-none focus:translate-y-0">
          {t.skip}
        </a>
      )}

      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-e border-border bg-background text-foreground md:flex", collapsed ? "w-16" : "w-64", className)}>
        <div className={cn("flex shrink-0 pt-3 pb-1", collapsed ? "flex-col items-center gap-1 px-2" : "items-start gap-1 px-3")}>
          <Workspace {...switcher} collapsed={collapsed} />
          <button
            type="button"
            aria-label={collapsed ? t.expand : t.collapse}
            onClick={() => { setOwn(!collapsed); onCollapsedChange?.(!collapsed) }}
            className={cn(iconButton, !collapsed && "mt-1")}
          >
            <PanelLeft aria-hidden className="rtl:-scale-x-100" />
          </button>
        </div>
        <Nav {...nav} collapsed={collapsed} link={renderLink} />
        {footer && <div className={cn("shrink-0 border-t border-border py-3", collapsed ? "px-2" : "px-3")}>{typeof footer === "function" ? footer(collapsed) : footer}</div>}
      </aside>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <div className="sticky top-0 z-40 flex min-h-14 items-center gap-1 border-b border-border bg-background px-2 text-foreground md:hidden">
          <Dialog.Trigger className={cn(iconButton, "size-11 text-foreground")}>
            <Lines />
            <span className="sr-only">{t.openMenu}{waiting && `, ${t.waitingSomewhere}`}</span>
            {waiting && <Dot className="end-2 top-2" />}
          </Dialog.Trigger>
          <span className="min-w-0 truncate font-semibold tracking-tight">
            {parent && <span className="me-2 font-normal text-muted-foreground">{parent.label}</span>}
            {current?.label ?? workspaces.find((one) => one.id === workspace)?.name}
          </span>
        </div>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none md:hidden dark:bg-black/60" />
          <Dialog.Popup className="fixed inset-y-0 start-0 z-50 flex w-[min(20rem,calc(100%-40px))] flex-col bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-foreground shadow-2xl outline-none transition-transform duration-200 ease-[cubic-bezier(.3,.7,.2,1)] data-ending-style:-translate-x-full data-starting-style:-translate-x-full motion-reduce:transition-none md:hidden rtl:data-ending-style:translate-x-full rtl:data-starting-style:translate-x-full">
            <Dialog.Title className="sr-only">{t.nav}</Dialog.Title>
            <div className="flex shrink-0 flex-wrap items-start justify-end gap-1 px-3 pt-3 pb-1">
              <Workspace {...switcher} collapsed={false} />
              <Dialog.Close aria-label={t.closeMenu} className={iconButton}><X aria-hidden /></Dialog.Close>
            </div>
            <Nav
              {...nav}
              collapsed={false}
              // Going to a page closes the menu.
              link={(props) => renderLink({ ...props, onClick: (event) => { props.onClick?.(event); setOpen(false) } })}
            />
            {footer && <div className="shrink-0 border-t border-border p-3">{typeof footer === "function" ? footer(false) : footer}</div>}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

const Lines = () => <span aria-hidden className="grid gap-[5px] *:h-0.5 *:rounded-full *:bg-current"><span className="w-5" /><span className="w-5" /></span>
