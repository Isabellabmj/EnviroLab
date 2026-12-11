import { useState, useEffect } from "react";
import { View, StyleSheet, Alert, Text, Pressable } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { subscribeToSamplings } from "../services/samplingService";

export default function MapScreen({ navigation, route }) {
  const [location, setLocation] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const selectLocation = route.params?.selectLocation === true;
  const [samplings, setSamplings] = useState([]);

  useEffect(() => {
    getLocation();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSamplings(setSamplings);

    return unsubscribe;
  }, []);

  async function getLocation() {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Manglende tilladelse", "Giv adgang til din placering");

        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.log("error getLocation " + error);
      Alert.alert("Fejl", "Kunne ikke hente GPS-position");
    }
  }

  function handleMapPress(event) {
    if (selectLocation) {
      setSelectedLocation(event.nativeEvent.coordinate);
    }
  }

  function confirmLocation() {
    if (!selectedLocation) {
      Alert.alert(
        "Ingen lokation valgt",
        "Vælg venligst en lokation på kortet",
      );
      return;
    }

    navigation.popTo("Sampling", {
      selectedLocation: selectedLocation,
    });
  }

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          style={styles.map}
          showsUserLocation={true}
          onPress={handleMapPress}
          showsMyLocationButton={true}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
          {selectLocation && selectedLocation && (
            <Marker coordinate={selectedLocation} title="Prøvetagningssted" />
          )}

          {!selectLocation &&
            samplings
              .filter((sampling) => sampling.location)
              .map((sampling) => (
                <Marker
                  key={sampling.id}
                  coordinate={sampling.location}
                  title={sampling.locationName}
                  description={`${sampling.sampleType} - ${sampling.sampleCount} prøver`}
                />
              ))}
        </MapView>
      )}
      {selectLocation && (
        <Pressable style={styles.button} onPress={confirmLocation}>
          <Text style={styles.buttonText}>Bekræft lokation</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  button: {
    backgroundColor: "#398363",
    padding: 16,
    margin: 20,
    marginBottom: 35,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
