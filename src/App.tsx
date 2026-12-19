import Header from '@/components/Header';
import Opening from '@/components/Opening';
import Partners from '@/components/Partners';
import Formats from '@/components/Formats';
import Works from '@/components/Works';
import Backstage from '@/components/Backstage';
import Team from '@/components/Team';
import Hire from '@/components/Hire';
import FAQ from '@/components/FAQ';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { useReveal } from '@/hooks/useReveal';

function App() {
  useReveal();

  return (
    <div className="min-h-screen bg-ink-950">
      <div className="film-grain" aria-hidden="true" />
      <Header />
      <main>
        <Opening />
        <Partners />
        <Formats />
        <Works />
        <Backstage />
        <Team />
        <Hire />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
