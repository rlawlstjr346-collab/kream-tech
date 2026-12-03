import { Suspense } from 'react';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SeedFile } from '@/lib/types';
import KreamTechApp from '@/components/KreamTechApp';

async function loadSeed(): Promise<SeedFile> {
  const raw = await fs.readFile(path.join(process.cwd(), 'public/data/setups-seed.json'), 'utf8');
  return JSON.parse(raw) as SeedFile;
}

export default async function Page() {
  const seed = await loadSeed();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <KreamTechApp setups={seed.setups} />
    </Suspense>
  );
}
