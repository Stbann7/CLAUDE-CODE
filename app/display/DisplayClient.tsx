'use client';

import { useState, useEffect } from 'react';
import { Playfair_Display } from 'next/font/google';
import type { Message } from '@/lib/db';

const playfair = Playfair_Display({ subsets: ['latin'] });

const CARD_PALETTES = [
  'bg-rose-50 border-rose-200',
  'bg-amber-50 border-amber-200',
  'bg-violet-50 border-violet-200',
  'bg-sky-50 border-sky-200',
  'bg-emerald-50 border-emerald-200',
  'bg-pink-50 border-pink-200',
  'bg-yellow-50 border-yellow-200',
  'bg-indigo-50 border-indigo-200',
];

function cardPalette(id: number) {
  return CARD_PALETTES[id % CARD_PALETTES.length];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function DisplayClient({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [guestUrl, setGuestUrl] = useState('');
  const [birthdayName, setBirthdayName] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setBirthdayName(params.get('for') ?? '');
    setGuestUrl(window.location.origin + '/');
  }, []);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      setMessages(data.messages ?? []);
    } finally {
      setLoading(false);
    }
  }

  const title = birthdayName ? `Livre d'or de ${birthdayName}` : "Livre d'or";

  return (
    <div className="min-h-screen bg-white">
      {/* Controls — hidden on print */}
      <div className="print:hidden fixed top-4 right-4 flex gap-2 z-20">
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-lg text-sm font-medium shadow-sm transition"
        >
          <svg
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Actualiser
        </button>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-sm font-medium shadow-sm transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Imprimer
        </button>
      </div>

      {/* QR code panel for sharing */}
      {guestUrl && (
        <div className="print:hidden fixed bottom-4 right-4 bg-white rounded-2xl shadow-lg border border-gray-100 p-4 text-center w-40">
          <p className="text-xs font-medium text-gray-500 mb-2">QR code invités</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=128x128&data=${encodeURIComponent(guestUrl)}`}
            alt="QR code formulaire invités"
            className="w-28 h-28 mx-auto rounded"
          />
          <p className="text-[10px] text-gray-300 mt-2 break-all leading-tight">{guestUrl}</p>
        </div>
      )}

      {/* Page content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-5xl mb-4 print:text-4xl">🎂</div>
          <h1 className={`${playfair.className} text-5xl font-bold text-gray-800 mb-3 print:text-4xl`}>
            {title}
          </h1>
          <p className="text-gray-400 text-sm">
            {messages.length} message{messages.length !== 1 ? 's' : ''} •{' '}
            {new Date().toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
          <div className="w-20 h-px bg-rose-300 mx-auto mt-5" />
        </div>

        {/* Messages */}
        {messages.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-xl mb-2">Aucun message pour l'instant…</p>
            <p className="text-sm">Partagez le QR code avec vos invités !</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5 print:columns-3 print:gap-4 print:space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`break-inside-avoid rounded-2xl border p-6 print:rounded-xl print:p-4 ${cardPalette(msg.id)}`}
              >
                <h2 className={`${playfair.className} text-2xl font-bold text-gray-800 mb-2 print:text-xl`}>
                  {msg.name}
                </h2>
                <div className="w-8 h-px bg-rose-300 mb-3" />
                <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
                  {msg.message}
                </p>
                <p className="text-gray-300 text-xs mt-4">{formatDate(msg.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
