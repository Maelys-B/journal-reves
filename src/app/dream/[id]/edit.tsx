import { Button, Column, Host, Text as UIText } from '@expo/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { deleteDream, dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { errorFeedback, successFeedback, warningFeedback } from '@/lib/haptics';
import type { Dream } from '@/types/dream';

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();

  const [dream, setDream] = useState<Dream | null | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getDream(db, id)
      .then((found) => {
        if (active) setDream(found);
      })
      .catch((error: unknown) => {
        console.error(error);
        if (active) setDream(null);
      });
    return () => {
      active = false;
    };
  }, [db, id]);

  const handleDelete = async () => {
    if (!confirming) {
      warningFeedback();
      setConfirming(true);
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteDream(db, id);
      successFeedback();
      router.dismissTo('/journal');
    } catch (error) {
      console.error(error);
      errorFeedback();
      setDeleteError('La suppression a échoué. Réessaie.');
      setDeleting(false);
    }
  };

  if (dream === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  if (dream === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          Ce rêve est introuvable. Il a peut-être été supprimé.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <DreamForm
        initialValue={dreamToInput(dream)}
        submitLabel="Enregistrer"
        onSubmit={async (input) => {
          await updateDream(db, id, input);
          router.back();
        }}
      />
      <View style={styles.footer}>
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
          <Column spacing={8} style={{ width: '100%' }}>
            {deleteError ? <UIText textStyle={{ color: theme.error }}>{deleteError}</UIText> : null}
            <Button
              variant={confirming ? 'filled' : 'outlined'}
              label={
                deleting ? 'Suppression…' : confirming ? 'Confirmer la suppression' : 'Supprimer'
              }
              onPress={handleDelete}
              disabled={deleting}
            />
            {confirming && !deleting ? (
              <Button variant="text" label="Annuler" onPress={() => setConfirming(false)} />
            ) : null}
          </Column>
        </Host>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 16, textAlign: 'center' },
  footer: { padding: 16 },
});
