import { StatusScreen } from '../components/status-screen';

export default function NotFound() {
  return (
    <StatusScreen
      title="Page not found"
      message="There’s nothing at this address. That’s 404, in signs."
      signs={['4', '0', '4']}
    />
  );
}
