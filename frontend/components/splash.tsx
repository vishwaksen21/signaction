/**
 * Opening animation: the logo pops up, ripples spread, the name rises, then it all fades away.
 * Pure CSS (see .splash in globals.css), so it plays before any JavaScript loads. The first
 * frame matches Android's own launch screen (white, logo centred), so the app hands over seamlessly.
 * The website shows it once per visit; the app on every cold start.
 */
export function Splash() {
  return (
    <>
      <script
        // Runs before the splash is parsed, so a repeat visit never sees it flash.
        dangerouslySetInnerHTML={{
          __html:
            "try{if(sessionStorage.getItem('sa-splash')){document.documentElement.classList.add('splash-seen')}else{sessionStorage.setItem('sa-splash','1')}}catch(e){}",
        }}
      />
      <div className="splash" aria-hidden="true">
        <div className="splash-glow" />
        <div className="splash-ring" />
        <div className="splash-ring splash-ring-2" />
        <div className="splash-mark">
          {/* eslint-disable-next-line @next/next/no-img-element -- must load with the HTML, before JS */}
          <img src="/logo.png" alt="" width={112} height={112} className="splash-logo" />
          <p className="splash-name">
            Sign<span>Action</span>
          </p>
          <p className="splash-tagline">English to Indian Sign Language</p>
        </div>
      </div>
    </>
  );
}
