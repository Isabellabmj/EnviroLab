import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function LoginScreen() {

  // State til brugerens loginoplysninger
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Holder styr på, om login er i gang
  const [loading, setLoading] = useState(false);

  // Funktion til login med Firebase Authentication
  const handleLogin = async () => {

    // Kontrollerer, at begge felter er udfyldt
    if (!email.trim() || !password) {
      Alert.alert("Manglende oplysninger", "Udfyld begge felter.");
      return;
    }

    setLoading(true);

    try {
      // Forsøger at logge brugeren ind
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      Alert.alert("Login gennemført", "Velkommen til EnviroLab!");

    } catch (error) {
      // Håndterer fejl ved login
      console.log(error.code);

      Alert.alert(
        "Login mislykkedes",
        "Kontrollér din e-mail og adgangskode, eller prøv igen senere."
      );

    } finally {
      // Stopper loading, uanset om login lykkes
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>EnviroLab</Text>

      <Text style={styles.subtitle}>
        Fra prøvetagning til analyse
      </Text>

      <Text style={styles.heading}>Velkommen</Text>

      <Text style={styles.description}>
        Log ind på din laboratoriekonto
      </Text>

      <Text style={styles.label}>E-mail</Text>

      <TextInput
        style={styles.input}
        placeholder="Indtast din e-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Adgangskode</Text>

      <TextInput
        style={styles.input}
        placeholder="Indtast din adgangskode"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={[
          styles.button,
          loading && styles.disabledButton
        ]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Log ind</Text>
        )}
      </Pressable>

    </View>
  );
}

// Styling af loginskærmen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8F6",
    justifyContent: "center",
    padding: 30,
  },

  title: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#398363",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#60756A",
    textAlign: "center",
    marginBottom: 50,
  },

  heading: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#243D30",
  },

  description: {
    fontSize: 15,
    textAlign: "center",
    color: "#60756A",
    marginTop: 8,
    marginBottom: 30,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#243D30",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCD8D0",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#398363",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.6,
  },
});