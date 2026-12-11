import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { RichContent } from "@/components/features/RichContent"
import { InlineCodeTitle } from "@/components/ui/inline-code-title"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { QaBlock } from "@/lib/types"
import { cn } from "@/lib/utils"

export function QaBlockView({ block }: { block: QaBlock }) {
  const [open, setOpen] = useState(Boolean(block.defaultOpen))

  const extraTabs = [
    block.whyHtml
      ? { id: "why", label: "Why interviewers ask", html: block.whyHtml }
      : null,
    block.followUpsHtml
      ? { id: "followUps", label: "Follow-ups", html: block.followUpsHtml }
      : null,
    block.codeHtml ? { id: "code", label: "Code", html: block.codeHtml } : null,
  ].filter((t): t is { id: string; label: string; html: string } => t !== null)

  return (
    <div data-slot="qa-block" className="border-y border-border/70 py-3.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] font-medium tracking-wider text-brand uppercase">
            {open ? "Hide answer" : "Reveal answer"}
          </div>
          <h3 className="font-heading text-base font-semibold text-foreground">
            <InlineCodeTitle text={block.question} />
          </h3>
        </div>

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast)",
            open && "rotate-180 text-brand"
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3.5 space-y-3.5 pt-1">
              <RichContent html={block.answerHtml} className="text-sm" />

              {extraTabs.length > 0 && (
                <Tabs defaultValue={extraTabs[0].id}>
                  <TabsList className="w-full flex-wrap justify-start sm:w-fit">
                    {extraTabs.map((tab) => (
                      <TabsTrigger key={tab.id} value={tab.id}>
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {extraTabs.map((tab) => (
                    <TabsContent
                      key={tab.id}
                      value={tab.id}
                      className="mt-2.5 border-l-2 border-border pl-3.5"
                    >
                      <RichContent html={tab.html} className="text-sm" />
                    </TabsContent>
                  ))}
                </Tabs>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
