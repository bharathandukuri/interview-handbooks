import { CompareBlockView } from "@/components/article/CompareBlockView"
import { PitfallBlockView } from "@/components/article/PitfallBlockView"
import { PredictBlockView } from "@/components/article/PredictBlockView"
import {
  ConstraintsBlockView,
  HintsBlockView,
  SolutionBlockView,
  TestCaseBlockView,
} from "@/components/article/ProblemBlocks"
import { QaBlockView } from "@/components/article/QaBlockView"
import { CodeBlock } from "@/components/features/CodeBlock"
import { MermaidDiagram } from "@/components/features/MermaidDiagram"
import { RichContent } from "@/components/features/RichContent"
import { Callout } from "@/components/ui/callout"
import type { ArticleBlock } from "@/lib/types"

interface BlockRendererProps {
  block: ArticleBlock
}

export function BlockRenderer({ block }: BlockRendererProps) {
  switch (block.kind) {
    case "prose":
      return (
        <div data-block-id={block.id} data-block-kind="prose">
          <RichContent html={block.html} />
        </div>
      )

    case "code":
      return (
        <div
          data-block-id={block.id}
          data-block-kind="code"
          className="space-y-2"
        >
          <CodeBlock
            html={block.html}
            language={block.language}
            rawCode={block.rawCode}
            title={block.title}
            outputHtml={block.outputHtml}
            className="my-0"
          />
          {block.captionHtml && (
            <RichContent
              html={block.captionHtml}
              className="text-sm text-muted-foreground"
            />
          )}
        </div>
      )

    case "callout":
      return (
        <div data-block-id={block.id} data-block-kind="callout">
          <Callout variant={block.variant} title={block.title} className="my-0">
            <RichContent html={block.html} className="text-sm" />
          </Callout>
        </div>
      )

    case "diagram":
      return (
        <div data-block-id={block.id} data-block-kind="diagram">
          <MermaidDiagram
            code={block.code}
            title={block.title ?? "Diagram"}
            className="my-0"
          />
        </div>
      )

    case "compare":
      return (
        <div data-block-id={block.id} data-block-kind="compare">
          <CompareBlockView block={block} />
        </div>
      )

    case "pitfall":
      return (
        <div data-block-id={block.id} data-block-kind="pitfall">
          <PitfallBlockView block={block} />
        </div>
      )

    case "predict":
      return (
        <div data-block-id={block.id} data-block-kind="predict">
          <PredictBlockView block={block} />
        </div>
      )

    case "qa":
      return (
        <div data-block-id={block.id} data-block-kind="qa">
          <QaBlockView block={block} />
        </div>
      )

    case "testcase":
      return (
        <div data-block-id={block.id} data-block-kind="testcase">
          <TestCaseBlockView block={block} />
        </div>
      )

    case "constraints":
      return (
        <div data-block-id={block.id} data-block-kind="constraints">
          <ConstraintsBlockView block={block} />
        </div>
      )

    case "hints":
      return (
        <div data-block-id={block.id} data-block-kind="hints">
          <HintsBlockView block={block} />
        </div>
      )

    case "solution":
      return (
        <div data-block-id={block.id} data-block-kind="solution">
          <SolutionBlockView block={block} />
        </div>
      )
  }
}
