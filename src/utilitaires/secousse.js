import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";

export function useSecousse(quandSecoue) {
  useFocusEffect(
    useCallback(() => {
      let abonnement = null;
      let actif = true;

      async function demarrer() {
        try {
          if (Accelerometer.requestPermissionsAsync) {
            await Accelerometer.requestPermissionsAsync();
          }
        } catch {}

        if (!actif) return;

        Accelerometer.setUpdateInterval(200);
        abonnement = Accelerometer.addListener(({ x, y, z }) => {
          const force = Math.sqrt(x * x + y * y + z * z);
          if (force > 1.45) {
            quandSecoue();
          }
        });
      }

      demarrer();

      return () => {
        actif = false;
        if (abonnement) {
          abonnement.remove();
        }
      };
    }, [quandSecoue])
  );
}
