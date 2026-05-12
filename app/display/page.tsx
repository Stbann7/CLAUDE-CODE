import { getMessages } from '@/lib/db';
import DisplayClient from './DisplayClient';

export const dynamic = 'force-dynamic';

export default async function DisplayPage() {
  const messages = await getMessages();
  return <DisplayClient initialMessages={messages} />;
}
