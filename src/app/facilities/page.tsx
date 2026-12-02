import { PageHero } from "@/components/sections/PageHero"
import { FacilitiesSection } from "@/components/sections/FacilitiesSection"
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection"
import { CtaBand } from "@/components/sections/CtaBand"
import { pageMetadata } from "@/lib/metadata"

export const metadata = pageMetadata({
  path: "/facilities",
  title: "Facilities",
  description:
    "STLamitech’s seating material facilities in Chennai and Pune, supported by lab, storage, transport and automotive packing capabilities.",
})

export default function FacilitiesPage() {
  return (
    <>
      <PageHero
        path="/facilities"
        eyebrow="Facilities"
        title="Where Comfort Is Made."
        description="Automotive-standard, industrial-grade seating material manufacturing in Chennai and Pune, supported by in-house laboratory, storage and logistics infrastructure."
        image="/images/facilities-banner.webp"
        imageAlt="STLamitech production hall with lamination lines running rolls of seating material across a blue shop floor"
        imagePosition="center 55%"
      />
      <FacilitiesSection />
      <CapabilitiesSection />
      <CtaBand />
    </>
  )
}
