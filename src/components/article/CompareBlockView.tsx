import { RichContent } from "@/components/features/RichContent"
import type { CompareBlock } from "@/lib/types"

export function CompareBlockView({ block }: { block: CompareBlock }) {
  const headers = block.tableHeaders ?? null
  const rows = block.tableRows ?? null

  const hasThreeCols =
    headers !== null && headers.length === 3 && rows !== null && rows.length > 0
  const hasTwoCols =
    headers !== null && headers.length === 2 && rows !== null && rows.length > 0

  return (
    <div data-slot="compare-block" className="space-y-3">
      {block.title && (
        <h3 className="font-heading text-base font-semibold text-foreground">
          {block.title}
        </h3>
      )}

      <div className="overflow-x-auto rounded-lg border border-border">
        {hasThreeCols || hasTwoCols ? (
          <table className="w-full min-w-[460px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-2/60">
                {hasThreeCols && (
                  <th className="w-1/4 px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                    <RichContent
                      html={headers[0] ?? ""}
                      className="text-xs [&_p]:m-0"
                    />
                  </th>
                )}
                <th className="px-4 py-2.5 font-heading text-sm font-semibold text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                      aria-hidden="true"
                    />
                    <span>{block.left}</span>
                  </span>
                </th>
                <th className="px-4 py-2.5 font-heading text-sm font-semibold text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-2)" }}
                      aria-hidden="true"
                    />
                    <span>{block.right}</span>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {rows.map((cells, rowIdx) => (
                <tr key={rowIdx}>
                  {hasThreeCols && (
                    <td className="px-4 py-2.5 align-top font-medium text-muted-foreground">
                      <RichContent
                        html={cells[0] ?? ""}
                        className="text-sm [&_p]:m-0"
                      />
                    </td>
                  )}
                  <td className="px-4 py-2.5 align-top">
                    <RichContent
                      html={cells[hasThreeCols ? 1 : 0] ?? ""}
                      className="text-sm [&_p]:m-0"
                    />
                  </td>
                  <td className="px-4 py-2.5 align-top">
                    <RichContent
                      html={cells[hasThreeCols ? 2 : 1] ?? ""}
                      className="text-sm [&_p]:m-0"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-4">
            <RichContent html={block.tableHtml} />
          </div>
        )}
      </div>

      {block.verdictHtml && (
        <div className="border-l-2 border-[var(--accent)] pl-3.5 text-sm text-muted-foreground">
          <RichContent
            html={block.verdictHtml}
            className="text-sm text-muted-foreground [&>p]:my-0"
          />
        </div>
      )}
    </div>
  )
}
