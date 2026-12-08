import { Suspense } from 'react';
import { CharacterSheetView } from '@/components/CharacterSheetView';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getBackupStatus } from '@/server/backups';
import { getCharacterSheet } from '@/server/game';

/**
 * The pillars version's first page (quests, streaks, seven pillars). Nothing
 * links here any more; it stays until the owner decides what happens to quests.
 */
export default function Old() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Sheet />
    </Suspense>
  );
}

async function Sheet() {
  const [sheet, backup] = await Promise.all([getCharacterSheet(), getBackupStatus()]);
  return sheet ? <CharacterSheetView sheet={sheet} backup={backup} /> : <EmptySave />;
}
