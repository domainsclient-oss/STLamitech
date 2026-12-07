import Image from "next/image"
import { AmbientVideo } from "@/components/ui/AmbientVideo"
import { Reveal } from "@/components/ui/Reveal"

const photos = [
  {
    src: "/images/machinery/karl-mayer-warp-beams.webp",
    alt: "Karl Mayer warp-knitting machine with polished warp beams above three widths of patterned mesh fabric",
    position: "center 70%",
  },
  {
    src: "/images/machinery/karl-mayer-needle-bed.webp",
    alt: "Plain knitted fabric leaving the needle bed of a Karl Mayer machine and winding onto rolls",
    position: "center",
  },
]

export function MachinerySection() {
  return (
    <section id="machinery" aria-label="Karl Mayer warp-knitting machines" className="bg-white py-24 md:py-32 xl:py-40">
      <div className="container-page grid gap-4 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <AmbientVideo
            src="/videos/karl-mayer.mp4"
            poster="/images/machinery/karl-mayer-poster.webp"
            label="A Karl Mayer warp-knitting machine knitting mesh fabric on the production floor"
            className="aspect-video"
          />
        </Reveal>

        {/* From lg up the two photos split the video's height between them. */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
          {photos.map((photo, i) => (
            <Reveal
              key={photo.src}
              variant="image"
              delay={120 + i * 140}
              className="relative aspect-[4/3] overflow-hidden bg-mist lg:aspect-auto lg:min-h-0"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1440px) 460px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
                style={{ objectPosition: photo.position }}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
