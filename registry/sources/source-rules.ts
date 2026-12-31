/**
 * What a check found out about one sentence and one source.
 * `changed` means the page can be read but does not say this any more. `gone` means the page cannot be read.
 */
export type SourceStatus = "supports" | "partly" | "changed" | "gone" | "unchecked"

export type Source = {
  id: string
  title: string
  /** Becomes a link only when it is a full http or https address. */
  url?: string
}

export type Citation = {
  /** The id of a source. */
  source: string
  /** Leave it out when nobody compared the sentence with the source. */
  status?: SourceStatus
  /** The passage in the source. For `changed`: what the page says now. For `gone`: the copy from when it was read. */
  quote?: string
}

export type AnswerPart = {
  /** One sentence or claim, with the spaces around it. */
  text: string
  citations?: readonly Citation[]
}

/** `missing`: the answer names a source that was never delivered. A model can invent one. */
export type Finding = SourceStatus | "missing"

/** An address from a model can be anything. Only complete web addresses without a hidden user name become links. */
export function safeLink(url: string | undefined): { href: string; host: string } | null {
  if (!url || !/^https?:\/\//i.test(url.trim())) return null
  try {
    const { protocol, hostname, username, password, href } = new URL(url.trim())
    if ((protocol !== "https:" && protocol !== "http:") || !hostname || username || password) return null
    return { href, host: hostname.replace(/^www\./, "") }
  } catch {
    return null
  }
}

export function findingOf(citation: Citation, sources: readonly Source[]): Finding {
  return sources.some((source) => source.id === citation.source) ? (citation.status ?? "unchecked") : "missing"
}

/** `firm`: a source says it. `loose`: nobody can be sure. `broken`: the sources we have do not say it. `none`: no source is named. */
export type Ground = "firm" | "loose" | "broken" | "none"

/** One source that says it is enough. Otherwise one that contradicts it counts more than one that is unclear. */
export function groundOf(findings: readonly Finding[]): Ground {
  if (findings.length === 0) return "none"
  if (findings.includes("supports")) return "firm"
  return findings.includes("changed") || findings.includes("missing") ? "broken" : "loose"
}

const order: readonly Finding[] = ["changed", "missing", "gone", "partly", "unchecked", "supports"]
/** The finding that a person should know first. */
export const worstOf = (findings: readonly Finding[]): Finding | undefined => order.find((finding) => findings.includes(finding))
