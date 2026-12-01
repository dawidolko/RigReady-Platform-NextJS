/*
 * Route: one game page in English, generated for every game in the
 * current deal snapshot.
 */

import { notFound } from 'next/navigation';
import { GamePage, gameMetadata } from '@/components/pages/GamePage';
import { gameBySlug, games } from '@/lib/data';

export const dynamicParams = false;

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = gameBySlug(slug);
  return game ? gameMetadata('en', game) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  return <GamePage locale="en" game={game} />;
}
