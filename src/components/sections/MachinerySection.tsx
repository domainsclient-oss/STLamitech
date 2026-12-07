import Image from "next/image"
import { Reveal } from "@/components/ui/Reveal"

const photos = [
  {
    src: "/infra-plant-floor.webp",
    alt: "Lamination plant floor with fabric rolls on unwind stands and a line of lamination machines with extraction ducts",
    sizes: "(min-width: 1440px) 760px, (min-width: 768px) 58vw, 100vw",
    position: "center",
  },
  {
    src: "/infra-production-floor.webp",
    alt: "Operator in safety glasses and mask adjusting a roller as laminated fabric runs off a large roll",
    sizes: "(min-width: 1440px) 560px, (min-width: 768px) 42vw, 100vw",
    position: "65% center",
  },
]

export function MachinerySection() {
  return (
    <section id="machinery" aria-label="Inside our production facility" className="bg-white py-24 md:py-32 xl:py-40">
      {/* From md up the wider photo sets the row height and the narrower one crops to match. */}
      <div className="container-page grid gap-4 md:grid-cols-[1.4fr_1fr]">
        {photos.map((photo, i) => (
          <Reveal
            key={photo.src}
            variant="image"
            delay={i * 140}
            className={
              i === 0
                ? "relative aspect-[3/2] overflow-hidden bg-mist"
                : "relative aspect-[3/2] overflow-hidden bg-mist md:aspect-auto"
            }
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={photo.sizes}
              className="object-cover"
              style={{ objectPosition: photo.position }}
            />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
