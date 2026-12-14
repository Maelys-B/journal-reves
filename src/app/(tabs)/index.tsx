import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { createDream } from '@/data/dream-repository';

export default function NewDreamScreen() {
  const db = useSQLiteContext();

  return (
    <Screen>
      <DreamForm
        onSubmit={async (input) => {
          await createDream(db, input);
          router.navigate('/journal');
        }}
      />
    </Screen>
  );
}
