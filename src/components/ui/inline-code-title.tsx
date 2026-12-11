import { splitInlineCode } from "@/lib/text"

interface InlineCodeTitleProps {
  text: string
  className?: string
}

export function InlineCodeTitle({ text, className }: InlineCodeTitleProps) {
  const segments = splitInlineCode(text)

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.isCode ? (
          <code key={idx} className="font-mono text-[0.92em] font-medium">
            {seg.text}
          </code>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </span>
  )
}
