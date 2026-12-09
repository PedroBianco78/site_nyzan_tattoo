import { Contact, Footer, WhatsFab } from "./components/Contact";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Quote } from "./components/Quote";
import { Artist, Pillars, Studio, StylesMarquee } from "./components/Sections";
import { Work } from "./components/Work";

export function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <StylesMarquee />
        <Studio />
        <Artist />
        <Pillars />
        <Work />
        <Quote />
        <Contact />
      </main>
      <Footer />
      <WhatsFab />
    </>
  );
}
