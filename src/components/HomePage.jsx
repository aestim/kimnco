import { useEffect } from "react";
import Hero from "./Hero";
import CompanyIntro from "./CompanyIntro";
import PortfolioPreview from "./PortfolioPreview";
import BusinessAreas from "./BusinessAreas";
import Partners from "./Partners";
import Timeline from "./Timeline";
import CTA from "./CTA";

const HomePage = () => {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    // Not querySelector: a hash like #123 is an invalid selector and throws.
    const el = document.getElementById(hash.slice(1));
    if (el) {
      setTimeout(() => el.scrollIntoView(), 150);
    }
  }, []);

  return (
    <>
      <Hero />
      <div className="grid grid-cols-1">
        <CompanyIntro />
        <PortfolioPreview />
      </div>
      <BusinessAreas />
      <Partners />
      <Timeline />
      <CTA />
    </>
  );
};

export default HomePage;
