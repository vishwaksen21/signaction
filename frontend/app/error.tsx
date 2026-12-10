'use client';

import { useEffect } from 'react';
import { StatusScreen } from '../components/status-screen';

export default function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      title="Something went wrong"
      message="This screen ran into a problem. Try again, or go back and carry on."
      onRetry={reset}
    />
  );
}
