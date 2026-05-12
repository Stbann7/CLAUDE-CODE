import { NextResponse } from 'next/server';
import { getMessages, addMessage } from '@/lib/db';

export async function GET() {
  try {
    const messages = await getMessages();
    return NextResponse.json({ messages });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Impossible de récupérer les messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = (body.name ?? '').toString().trim().slice(0, 100);
    const message = (body.message ?? '').toString().trim().slice(0, 500);

    if (!name || !message) {
      return NextResponse.json({ error: 'Prénom et message sont requis' }, { status: 400 });
    }

    const saved = await addMessage(name, message);
    return NextResponse.json({ message: saved }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Impossible de sauvegarder le message' }, { status: 500 });
  }
}
