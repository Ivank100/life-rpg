import { Suspense } from 'react';
import { CharacterSheetView } from '@/components/CharacterSheetView';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getCharacterSheet } from '@/server/sheet';

export default function Home() {
  return (
    // The fallback is part of the instant static shell; the sheet itself is
    // read from the database on every request and streams in.
    <Suspense fallback={<SheetLoading />}>
      <Sheet />
    </Suspense>
  );
}

async function Sheet() {
  const sheet = await getCharacterSheet();
  return sheet ? <CharacterSheetView sheet={sheet} /> : <EmptySave />;
}
