import Hero from "@/components/Hero";
import LetteringSection from "@/components/LetteringSection";
import ShapesSection from "@/components/ShapesSection";
import SidesSection from "@/components/SidesSection";
import { PrivateRegSection, MakerSection, BeforeSection, ReviewsRelated, SiteFooter } from "@/components/LowerSections";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <LetteringSection />
        <ShapesSection />
        <SidesSection />
        <PrivateRegSection />
        <MakerSection />
        <BeforeSection />
        <ReviewsRelated />
        <div id="plate-builder" />
      </main>
      <SiteFooter />
    </>
  );
}
