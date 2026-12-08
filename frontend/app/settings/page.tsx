import { notFound } from 'next/navigation';
import { SettingsScreen } from '../../components/app/settings-screen';
import { IS_APP_BUILD } from '../../lib/app-build';

// Settings belongs to the Android app; the website has no such page.
export default function SettingsPage() {
  if (!IS_APP_BUILD) notFound();
  return <SettingsScreen />;
}
