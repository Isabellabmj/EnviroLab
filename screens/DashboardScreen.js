import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";

import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { getUserProfile } from "../services/userService";

export default function DashboardScreen({ navigation }) {
  // Gemmer brugerprofilen fra Firestore
  const [userProfile, setUserProfile] = useState(null);

  // Henter brugerprofilen, når dashboardet åbnes
  useEffect(() => {
    loadUserProfile();
  }, []);

  // Henter den indloggede brugers profil
  async function loadUserProfile() {
    try {
      const userId = auth.currentUser.uid;
      const profile = await getUserProfile(userId);

      setUserProfile(profile);
    } catch (error) {
      console.log("error loadUserProfile " + error);
      alert("Kunne ikke hente brugerprofilen");
    }
  }

  // Logger brugeren ud af Firebase
  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.log("error logout " + error);
      alert("Kunne ikke logge ud");
    }
  }

  return (
    <ScrollView style={styles.container}>
      {/* Overskrift */}
      <Text style={styles.title}>EnviroLab</Text>

      <Text style={styles.subtitle}>Fra prøvetagning til analyse</Text>

      {/* Viser brugerens navn og rolle */}
      <Text style={styles.heading}>
        Velkommen{userProfile ? ", " + userProfile.name : ""}
      </Text>

      {userProfile && (
        <Text style={styles.role}>Rolle: {userProfile.role}</Text>
      )}

      <Text style={styles.description}>Dit laboratorieoverblik</Text>

      {/* Overblik over prøver */}
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.number}>0</Text>
          <Text style={styles.cardText}>Aktive prøver</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.number}>0</Text>
          <Text style={styles.cardText}>Afventer analyse</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.number}>0</Text>
          <Text style={styles.cardText}>Under analyse</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.number}>0</Text>
          <Text style={styles.cardText}>Afsluttede prøver</Text>
        </View>
      </View>

      {/* Appens funktioner */}
      <Text style={styles.heading}>Funktioner</Text>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate("Sampling")}
      >
        <Text style={styles.buttonText}>Ny prøvetagning</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate("Map")}
      >
        <Text style={styles.buttonText}>Prøvetagningskort</Text>
      </Pressable>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Prøvemodtagelse</Text>
      </Pressable>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Scan prøve</Text>
      </Pressable>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Instrumenter</Text>
      </Pressable>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Historik</Text>
      </Pressable>

      {/* Logout */}
      <Pressable style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Log ud</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8F6",
    padding: 20,
    paddingTop: 65,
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
    marginBottom: 30,
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#243D30",
    marginTop: 20,
    marginBottom: 10,
  },

  role: {
    fontSize: 14,
    fontWeight: "600",
    color: "#398363",
    marginBottom: 10,
  },

  description: {
    fontSize: 15,
    color: "#60756A",
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },

  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CCD8D0",
    padding: 20,
  },

  number: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#398363",
  },

  cardText: {
    fontSize: 14,
    color: "#60756A",
    marginTop: 5,
  },

  button: {
    backgroundColor: "#398363",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  logoutButton: {
    borderWidth: 1,
    borderColor: "#398363",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 15,
    marginBottom: 40,
  },

  logoutText: {
    color: "#398363",
    fontSize: 16,
    fontWeight: "bold",
  },
});
