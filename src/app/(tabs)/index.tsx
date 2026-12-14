import { router } from 'expo-router';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { addDream } from '@/storage/dream-storage';

export default function NewDreamScreen() {
  return (
    <Screen>
      <DreamForm
        onSubmit={async (input) => {
          await addDream(input);
          router.navigate('/journal');
        }}
      />
    </Screen>
  );
}
