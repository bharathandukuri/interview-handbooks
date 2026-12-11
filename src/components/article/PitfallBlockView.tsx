import { RichContent } from "@/components/features/RichContent"
import type { PitfallBlock } from "@/lib/types"

export function PitfallBlockView({ block }: { block: PitfallBlock }) {
  return (
    <div data-slot="pitfall-block" className="space-y-3">
      {block.title && (
        <h3 className="font-heading text-base font-semibold text-foreground">
          {block.title}
        </h3>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <RichContent
          html={block.trapHtml}
          codeTone="trap"
          codeTitle="Avoid"
          className="min-w-0 [&_[data-slot=code-block]]:my-0"
        />
        <RichContent
          html={block.fixHtml}
          codeTone="fix"
          codeTitle="Prefer"
          className="min-w-0 [&_[data-slot=code-block]]:my-0"
        />
      </div>

      {block.whyHtml && (
        <div className="text-sm text-muted-foreground">
          <RichContent
            html={block.whyHtml}
            className="text-sm text-muted-foreground"
          />
        </div>
      )}
    </div>
  )
}
