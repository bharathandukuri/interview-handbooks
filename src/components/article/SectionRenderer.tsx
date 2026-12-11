import { BlockRenderer } from "@/components/article/BlockRenderer"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import type { ArticleKind, ArticleSection } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SectionRendererProps {
  section: ArticleSection
  index: number
  articleKind: ArticleKind
}

export function SectionRenderer({
  section,
  articleKind,
}: SectionRendererProps) {
  const isNoteSection = articleKind === "problem" && section.role === "note"

  return (
    <section
      id={section.id}
      data-article-section={section.role}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-20 space-y-4"
    >
      <h2
        id={`${section.id}-heading`}
        className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-[22px]"
      >
        <InlineCodeTitle text={section.title} />
      </h2>

      <div
        className={cn(
          "space-y-5",
          isNoteSection && "border-l-2 border-border pl-4 text-muted-foreground"
        )}
      >
        {section.blocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </div>
    </section>
  )
}
