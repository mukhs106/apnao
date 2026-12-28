import { Featured } from "../components/Featured";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { Swap } from "../components/Swap";
import { Waitlist } from "../components/Waitlist";

export function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Swap />
        <HowItWorks />
        <Featured />
        <Waitlist />
      </main>
      <Footer />
    </>
  );
}
