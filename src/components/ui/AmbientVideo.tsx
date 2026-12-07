"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

type AmbientVideoProps = {
  src: string
  /** Shown until playback starts; keeps the box filled without downloading the video. */
  poster: string
  /** Describes the footage for assistive technology. */
  label: string
  className?: string
}

/**
 * Silent looping footage. Nothing but the poster downloads until the video scrolls into view;
 * it plays only while on screen and stays paused once a visitor pauses it.
 * Visitors who prefer reduced motion see the poster and can start it themselves.
 */
export function AmbientVideo({ src, poster, label, className }: AmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const pausedByVisitor = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Autoplay can be refused (e.g. data saver); the play button remains available.
          if (!pausedByVisitor.current) video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  function togglePlay() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      pausedByVisitor.current = false
      video.play().catch(() => {})
    } else {
      pausedByVisitor.current = true
      video.pause()
    }
  }

  return (
    <div className={cn("relative overflow-hidden bg-charcoal-deep", className)}>
      <video
        ref={videoRef}
        className="absolute inset-0 size-full object-cover"
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute right-4 bottom-4 flex size-11 items-center justify-center rounded-full bg-charcoal-deep/70 text-white backdrop-blur-sm transition-colors duration-300 hover:bg-white hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:right-6 md:bottom-6"
      >
        {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4 translate-x-px" />}
      </button>
    </div>
  )
}
