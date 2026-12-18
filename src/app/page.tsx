import AtelierCraftBand from "@/components/AtelierCraftBand";
import CollectionSection from "@/components/CollectionSection";
import HeroSection from "@/components/HeroSection";
import WorkshopsTeaser from "@/components/WorkshopsTeaser";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CollectionSection />
      <AtelierCraftBand />
      <WorkshopsTeaser />
    </>
  );
}
