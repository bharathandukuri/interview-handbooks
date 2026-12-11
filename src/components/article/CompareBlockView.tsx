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

      <div className="overflow-x-auto">
        {hasThreeCols || hasTwoCols ? (
          <table className="w-full min-w-[460px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                {hasThreeCols && (
                  <th className="w-1/4 py-2.5 pr-4 text-xs font-semibold text-muted-foreground">
                    <RichContent
                      html={headers[0] ?? ""}
                      className="text-xs [&_p]:m-0"
                    />
                  </th>
                )}
                <th className="px-4 py-2.5 font-heading text-sm font-semibold text-foreground first:pl-0">
                  {block.left}
                </th>
                <th className="py-2.5 pl-4 font-heading text-sm font-semibold text-foreground">
                  {block.right}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {rows.map((cells, rowIdx) => (
                <tr key={rowIdx}>
                  {hasThreeCols && (
                    <td className="py-2.5 pr-4 align-top font-medium text-muted-foreground">
                      <RichContent
                        html={cells[0] ?? ""}
                        className="text-sm [&_p]:m-0"
                      />
                    </td>
                  )}
                  <td className="px-4 py-2.5 align-top first:pl-0">
                    <RichContent
                      html={cells[hasThreeCols ? 1 : 0] ?? ""}
                      className="text-sm [&_p]:m-0"
                    />
                  </td>
                  <td className="py-2.5 pl-4 align-top">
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
          <RichContent html={block.tableHtml} />
        )}
      </div>

      {block.verdictHtml && (
        <div className="border-l-2 border-border pl-3.5 text-sm text-muted-foreground">
          <RichContent
            html={block.verdictHtml}
            className="text-sm text-muted-foreground [&>p]:my-0"
          />
        </div>
      )}
    </div>
  )
}
