import { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
  Image,
  Switch,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { addSampling } from "../services/samplingService";
import * as Location from "expo-location";

export default function SamplingScreen({ navigation, route }) {
  const [locationName, setLocationName] = useState("");
  const [sampleType, setSampleType] = useState("");
  const [sampleCount, setSampleCount] = useState("1");
  const [selectMethod, setSelectMethod] = useState([]);
  const [notes, setNotes] = useState("");
  const [images, setImages] = useState([]);
  const [location, setLocation] = useState(null);
  const [isExternal, setIsExternal] = useState(false);
  const [externalSampler, setExternalSampler] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (route.params?.selectedLocation) {
      setLocation(route.params.selectedLocation);
      setAddress("");

      navigation.setParams({ selectedLocation: undefined });
    }
  }, [route.params?.selectedLocation]);

  const sampleTypes = [
    "Drikkevand",
    "Spildevand",
    "Grundvand",
    "Overfladevand",
    "Jord",
  ];

  const analysisMethods = [
    "pH",
    "Konduktivitet",
    "Nitrat/Ammonium",
    "ICP",
    "HPLC",
    "GC-MS",
    "Mikrobiologi",
    "Turbiditet",
    "Farve",
    "Smag/Lugt",
  ];

  function toggleMethod(method) {
    if (selectMethod.includes(method)) {
      setSelectMethod(selectMethod.filter((item) => item !== method));
    } else {
      setSelectMethod([...selectMethod, method]);
    }
  }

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

  async function findAddress() {
    if (address.trim() === "") {
      Alert.alert("Manglende adresse", "Indtast en adresse");
      return;
    }

    try {
      const results = await Location.geocodeAsync(address);

      if (results.length === 0) {
        Alert.alert("Adresse ikke fundet");
        return;
      }

      setLocation({
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      });

      Alert.alert("Adresse fundet");
    } catch (error) {
      console.log("error findAddress " + error);
      Alert.alert("Fejl", "Kunne ikke finde adressen");
    }
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Manglende tilladelse", "Giv adgang til kameraet.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages((previousImages) => [...previousImages, ...result.assets]);
    }
  }

  async function pickImages() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages((previousImages) => [...previousImages, ...result.assets]);
    }
  }

  function removeImage(index) {
    setImages((previousImages) =>
      previousImages.filter((image, i) => i !== index),
    );
  }

  async function registerSampling() {
    const count = Number(sampleCount);

    if (locationName.trim() === "") {
      Alert.alert("Manglende oplysninger", "Indtast prøvetagningssted");
      return;
    }

    if (sampleType === "") {
      Alert.alert("Manglende oplysninger", "Vælg prøvetype");
      return;
    }

    if (!Number.isInteger(count) || count < 1) {
      Alert.alert("Ugyldigt antal", "Indtast mindst én prøve");
      return;
    }

    if (selectMethod.length === 0) {
      Alert.alert("Manglende oplysninger", "Vælg mindst én analysetype");
      return;
    }

    if (isExternal && externalSampler.trim() === "") {
      Alert.alert("Manglende oplysninger", "Indtast navn eller virksomhed");
      return;
    }

    if (isExternal && !location) {
      Alert.alert(
        "Manglende position",
        "Find en adresse eller vælg en position på kortet",
      );
      return;
    }

    const sampling = {
      locationName: locationName.trim(),
      location: location,
      sampleType: sampleType,
      sampleCount: count,
      analysisMethods: selectMethod,
      notes: notes,
      isExternal: isExternal,
      externalSampler: isExternal ? externalSampler.trim() : "",
      address: isExternal ? address.trim() : "",
    };

    try {
      const eventId = await addSampling(sampling, images);

      console.log("Prøvetagning oprettet:", eventId);

      Alert.alert("Prøvetagning registreret", "Prøvetagningen er gemt");

      setLocationName("");
      setSampleType("");
      setSampleCount("1");
      setSelectMethod([]);
      setNotes("");
      setImages([]);
      setLocation(null);
      setIsExternal(false);
      setExternalSampler("");
      setAddress("");
    } catch (error) {
      console.log("error registerSampling " + error);
      Alert.alert("Fejl", "Kunne ikke gemme prøvetagningen");
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Ny prøvetagning</Text>

      <Text style={styles.description}>
        Registrer oplysninger om prøvetagningen
      </Text>

      {/* Prøvetagningssted */}
      <Text style={styles.label}>Prøvetagningssted</Text>

      <TextInput
        style={styles.input}
        placeholder="Indtast prøvetagningssted"
        value={locationName}
        onChangeText={setLocationName}
      />

      {/* Ekstern prøvetager */}
      <Text style={styles.label}>Prøvetager</Text>

      <View style={styles.options}>
        <Switch
          value={isExternal}
          onValueChange={(value) => {
            setIsExternal(value);
            setLocation(null);
            setAddress("");
          }}
          trackColor={{ true: "#398363" }}
        />

        <Text style={styles.optionText}>Udtaget af ekstern person</Text>
      </View>

      {/* Vises kun ved ekstern prøvetagning */}
      {isExternal && (
        <TextInput
          style={styles.input}
          placeholder="Navn eller virksomhed"
          value={externalSampler}
          onChangeText={setExternalSampler}
        />
      )}

      {/* Valg af prøvetagningssted */}
      <Text style={styles.label}>Prøvetagningsstedets position</Text>

      {isExternal ? (
        <>
          {/* Adressesøgning ved ekstern prøvetagning */}
          <TextInput
            style={styles.input}
            placeholder="Indtast adresse"
            value={address}
            onChangeText={(text) => {
              setAddress(text);
              setLocation(null);
            }}
          />

          <View style={styles.options}>
            <Pressable style={styles.option} onPress={findAddress}>
              <Text style={styles.optionText}>Find adresse</Text>
            </Pressable>

            <Pressable
              style={styles.option}
              onPress={() =>
                navigation.navigate("Map", {
                  selectLocation: true,
                })
              }
            >
              <Text style={styles.optionText}>Vælg på kort</Text>
            </Pressable>
          </View>
        </>
      ) : (
        /* GPS ved intern prøvetagning */
        <View style={styles.options}>
          <Pressable style={styles.option} onPress={getLocation}>
            <Text style={styles.optionText}>Hent GPS-position</Text>
          </Pressable>
        </View>
      )}

      {/* Viser den valgte position */}
      {location && (
        <Text style={styles.description}>
          Breddegrad: {location.latitude.toFixed(6)}
          {"\n"}
          Længdegrad: {location.longitude.toFixed(6)}
        </Text>
      )}

      {/* Valg af prøvetype */}
      <Text style={styles.label}>Prøvetype</Text>

      <View style={styles.options}>
        {sampleTypes.map((type) => (
          <Pressable
            key={type}
            style={[
              styles.option,
              sampleType === type && styles.selectedOption,
            ]}
            onPress={() => setSampleType(type)}
          >
            <Text
              style={[
                styles.optionText,
                sampleType === type && styles.selectedText,
              ]}
            >
              {type}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Antal prøver */}
      <Text style={styles.label}>Antal prøver</Text>

      <TextInput
        style={styles.input}
        value={sampleCount}
        onChangeText={setSampleCount}
        keyboardType="number-pad"
      />

      {/* Valg af en eller flere analysemetoder */}
      <Text style={styles.label}>Analysemetoder</Text>

      <View style={styles.options}>
        {analysisMethods.map((method) => (
          <Pressable
            key={method}
            style={[
              styles.option,
              selectMethod.includes(method) && styles.selectedOption,
            ]}
            onPress={() => toggleMethod(method)}
          >
            <Text
              style={[
                styles.optionText,
                selectMethod.includes(method) && styles.selectedText,
              ]}
            >
              {method}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Bemærkninger */}
      <Text style={styles.label}>Bemærkninger</Text>

      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Tilføj eventuelle bemærkninger"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Text style={styles.label}>Billede dokumentation</Text>

      <Text style={styles.description}>
        Tilføj et eller flere billeder af prøvetagningssted eller af prøver.
      </Text>

      <View style={styles.options}>
        <Pressable style={styles.option} onPress={takePhoto}>
          <Text style={styles.optionText}>Tag billede</Text>
        </Pressable>

        <Pressable style={styles.option} onPress={pickImages}>
          <Text style={styles.optionText}>Vælg billeder</Text>
        </Pressable>
      </View>

      <View style={styles.imageContainer}>
        {images.map((image, index) => (
          <View key={`${image.uri}-${index}`} style={styles.imageCard}>
            <Image source={{ uri: image.uri }} style={styles.previewImage} />

            <Pressable
              style={styles.removeButton}
              onPress={() => removeImage(index)}
            >
              <Text style={styles.removeText}>Fjern</Text>
            </Pressable>
          </View>
        ))}
      </View>

      {/* Registreringsknap */}
      <Pressable style={styles.button} onPress={registerSampling}>
        <Text style={styles.buttonText}>Registrer prøver</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8F6",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#398363",
    marginBottom: 10,
  },

  description: {
    fontSize: 15,
    color: "#60756A",
    marginBottom: 25,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#243D30",
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCD8D0",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 25,
  },

  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 25,
  },

  option: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCD8D0",
    borderRadius: 10,
    padding: 12,
  },

  selectedOption: {
    backgroundColor: "#398363",
    borderColor: "#398363",
  },

  optionText: {
    color: "#243D30",
    fontSize: 14,
  },

  selectedText: {
    color: "#FFFFFF",
  },

  notesInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },

  imageContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 25,
  },

  imageCard: {
    alignItems: "center",
  },

  previewImage: {
    width: 140,
    height: 140,
    borderRadius: 10,
  },

  removeButton: {
    padding: 8,
  },

  removeText: {
    color: "#B64040",
    fontWeight: "600",
  },

  button: {
    backgroundColor: "#398363",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
