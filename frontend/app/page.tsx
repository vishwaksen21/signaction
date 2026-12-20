import { AndroidBand } from '../components/site/android-band';
import { AppSlider } from '../components/site/app-slider';
import { Hero } from '../components/site/hero';
import { HowItWorks } from '../components/site/how-it-works';
import { PlayWithSigns } from '../components/site/play-with-signs';
import { WhereItRuns } from '../components/site/where-it-runs';
import { WordMarquee } from '../components/site/word-marquee';

function LandingPage() {
  return (
    <div className="bg-canvas text-label">
      <Hero />
      <HowItWorks />
      <PlayWithSigns />
      <AppSlider />
      <WhereItRuns />
      <WordMarquee />
      <AndroidBand />
    </div>
  );
}

// The Android app opens straight into Translate; the landing page is for the website.
// Picked at build time (the env value is inlined), so neither build bundles the other's screen.
const AppHome: React.ComponentType | null =
  process.env.NEXT_PUBLIC_APP_BUILD === '1' ? require('./translator/page').default : null;

export default function HomePage() {
  return AppHome ? <AppHome /> : <LandingPage />;
}
