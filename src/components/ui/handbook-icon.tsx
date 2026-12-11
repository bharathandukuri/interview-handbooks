import { BookOpen, Code2, Cpu, Database, Terminal } from "lucide-react"

interface HandbookIconProps {
  icon: string
  iconSvg?: string
}

function FallbackIcon({ icon }: { icon: string }) {
  const key = icon.trim().toLowerCase()
  const iconCls = "size-4 shrink-0 text-muted-foreground"

  if (
    key === "sql" ||
    key === "postgres" ||
    key === "postgresql" ||
    key === "database"
  ) {
    return <Database className={iconCls} aria-hidden="true" />
  }
  if (key === "terminal" || key === "bash" || key === "rust") {
    return <Terminal className={iconCls} aria-hidden="true" />
  }
  if (key === "system-design" || key === "architecture") {
    return <Cpu className={iconCls} aria-hidden="true" />
  }
  if (key === "code") {
    return <Code2 className={iconCls} aria-hidden="true" />
  }
  return <BookOpen className={iconCls} aria-hidden="true" />
}

export function HandbookIcon({ icon, iconSvg }: HandbookIconProps) {
  if (iconSvg) {
    return (
      <span
        data-slot="handbook-icon"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: iconSvg }}
      />
    )
  }

  return (
    <span
      data-slot="handbook-icon"
      className="inline-flex shrink-0 items-center justify-center"
    >
      <FallbackIcon icon={icon} />
    </span>
  )
}
