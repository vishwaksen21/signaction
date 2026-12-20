import type { Metadata } from 'next';
import { PageFrame } from '../../components/page-frame';

export const metadata: Metadata = {
  title: 'Privacy policy · SignAction',
  description: 'What SignAction does with what you type and say.',
};

const UPDATED = '16 December 2026';
const ISSUES = 'https://github.com/vishwaksen21/signaction/issues';

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'In short',
    body: (
      <p>
        SignAction has no accounts, no ads and no tracking. What you type is translated on your own device. We don’t
        sell or share anything about you.
      </p>
    ),
  },
  {
    title: 'Text you type',
    body: <p>Text is turned into signs on your phone or computer, in the app and on the website. It isn’t sent to us.</p>,
  },
  {
    title: 'Your voice',
    body: (
      <>
        <p>
          <strong className="font-semibold text-label">Android app:</strong> speech is turned into text on the phone.
          Recordings never leave it.
        </p>
        <p>
          <strong className="font-semibold text-label">Website:</strong> when you’re online, your recording is sent to
          the SignAction server to be turned into text, unless you’ve set up offline use in your browser. The server
          deletes the recording as soon as the text is ready. We don’t keep the recording or the text.
        </p>
        <p>The microphone is used only while you’re recording, and only after you allow it.</p>
      </>
    ),
  },
  {
    title: 'Online sign videos',
    body: (
      <p>
        When you’re online, on the website or in the Android app, a word without a recorded sign may play a sign
        video from YouTube, in its privacy-enhanced mode (youtube-nocookie.com). YouTube then receives a normal request
        from your browser or phone, which includes your IP address, and Google’s privacy policy applies to it. Without
        internet, only the recorded signs are used.
      </p>
    ),
  },
  {
    title: 'Kept on your device',
    body: (
      <p>
        Your recent and saved sentences, your light or dark choice, and the offline set-up are stored on your device
        only. Clearing the site’s data in your browser, or the app’s storage on Android, removes them. So does
        uninstalling the app.
      </p>
    ),
  },
  {
    title: 'Update check',
    body: (
      <p>
        When the app is online it checks the website for a newer version by downloading a small version file. Nothing
        about you is sent with it.
      </p>
    ),
  },
  {
    title: 'Hosting',
    body: (
      <p>
        The website runs on Vercel and the speech server on Render. Like any web server, they keep short-lived technical
        logs, such as IP addresses, to run the service and keep it secure.
      </p>
    ),
  },
  {
    title: 'Children',
    body: <p>SignAction doesn’t ask for or collect personal information, so it can be used at any age.</p>,
  },
  {
    title: 'Changes and contact',
    body: (
      <p>
        If this policy changes, this page and its date are updated. Questions? Open an issue on{' '}
        <a href={ISSUES} target="_blank" rel="noreferrer" className="font-semibold text-accent underline-offset-2 hover:underline">
          GitHub
        </a>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <PageFrame title="Privacy" subtitle={`Last updated ${UPDATED}`}>
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-title-2 font-display font-semibold tracking-[-0.02em] text-label">{s.title}</h2>
            <div className="mt-2 flex flex-col gap-3 text-body text-label-secondary">{s.body}</div>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}
