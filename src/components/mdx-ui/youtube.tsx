import { cn } from "@/lib/utils"

export interface YouTubeProps {
  id: string
  title?: string
  caption?: string
  className?: string
  start?: number
}

export function YouTube({ id, title = "YouTube video", caption, className, start }: YouTubeProps) {
  const src = `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`

  return (
    <figure className={cn("my-6", className)}>
      <div className="overflow-hidden rounded-lg border border-border" style={{ position: "relative", paddingBottom: "56.25%" }}>
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted-foreground italic">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
