import Hero from "@/components/Hero";
import LetteringSection from "@/components/LetteringSection";
import ShapesSection from "@/components/ShapesSection";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <LetteringSection />
        <ShapesSection />
        <div id="plate-builder" />
      </main>
    </>
  );
}
