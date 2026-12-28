import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "field-sizing-content min-h-36 max-h-[45dvh] w-full min-w-0 resize-y rounded-2xl border border-transparent bg-white/6 px-4 py-3.5 text-base leading-[1.65] transition-[background-color,border-color,box-shadow] outline-none placeholder:text-muted-foreground focus:border-primary/80 focus:ring-4 focus:ring-primary/10 focus:bg-primary/6 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
