import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";

export function useSecousse(quandSecoue) {
  useFocusEffect(
    useCallback(() => {
      Accelerometer.setUpdateInterval(100);
      const abonnement = Accelerometer.addListener(({ x, y, z }) => {
        const force = Math.sqrt(x * x + y * y + z * z);
        if (force > 1.5) {
          quandSecoue();
        }
      });

      return () => abonnement.remove();
    }, [quandSecoue])
  );
}
