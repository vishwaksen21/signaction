import { notFound } from 'next/navigation';
import PrototypeHarness from './harness';

// Internal design harness: not shipped in production web builds or the APK.
export default function PrototypeHarnessPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <PrototypeHarness />;
}
