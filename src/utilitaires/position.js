import * as Location from 'expo-location';

export async function lirePosition() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.log('Permission de localisation refusée');
      return null;
    }

    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = location.coords;

    const reverse = await Location.reverseGeocodeAsync({ latitude, longitude });
    const adresse = reverse[0];
    const ville = adresse?.city ?? adresse?.region ?? null;

    return { latitude, longitude, ville };
  } catch (error) {
    console.error('Erreur lors de la récupération de la position:', error);
    return null;
  }
}
