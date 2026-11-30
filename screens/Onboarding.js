import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const HERO_IMAGE_URL =
  "https://raw.githubusercontent.com" +
  "/Meta-Mobile-Developer-PC/Working-With-Data-API/main/images/bruschetta.jpg";

export default function Onboarding({ onComplete }) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");

  const isNameValid =
    firstName.trim().length > 0 &&
    /^[a-zA-Z\s\u0600-\u06FF]+$/.test(firstName.trim());
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isFormValid = isNameValid && isEmailValid;

  const handleNext = async () => {
    if (!isFormValid) return;
    const userData = {
      firstName: firstName.trim(),
      lastName: "",
      email: email.trim(),
      phoneNumber: "",
      avatar: null,
      notifications: {
        orderStatuses: true,
        passwordChanges: true,
        specialOffers: true,
        newsletter: true,
      },
    };
    await AsyncStorage.setItem("userProfile", JSON.stringify(userData));
    onComplete();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header Logo */}
        <View style={styles.header}>
          <Image
            source={require("../assets/images/little-lemon-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Hero Banner */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Little Lemon</Text>
          <Text style={styles.heroSubtitle}>Chicago</Text>
          <View style={styles.heroRow}>
            <Text style={styles.heroText}>
              We are a family owned Mediterranean restaurant, focused on
              traditional recipes served with a modern twist.
            </Text>
            <Image
              source={{
                uri: HERO_IMAGE_URL,
              }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Form Inputs */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={firstName}
            onChangeText={setFirstName}
          />

          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <TouchableOpacity
            style={[
              styles.nextButton,
              !isFormValid && styles.nextButtonDisabled,
            ]}
            disabled={!isFormValid}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContainer: { flexGrow: 1 },
  header: {
    paddingTop: 50,
    paddingBottom: 15,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  logo: { width: 180, height: 45 },
  heroSection: { backgroundColor: "#495E57", padding: 20 },
  heroTitle: { fontSize: 40, fontWeight: "bold", color: "#F4CE14" },
  heroSubtitle: { fontSize: 26, color: "#FFFFFF", marginBottom: 10 },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroText: {
    flex: 1,
    color: "#EDEFEE",
    fontSize: 15,
    lineHeight: 22,
    paddingRight: 12,
  },
  heroImage: {
    width: 120,
    height: 130,
    borderRadius: 12,
    backgroundColor: "#EDEFEE",
  },
  formContainer: { padding: 24, flex: 1 },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#495E57",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#333333",
  },
  nextButton: {
    backgroundColor: "#F4CE14",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 32,
  },
  nextButtonDisabled: { backgroundColor: "#E0E0E0" },
  nextButtonText: { fontSize: 18, fontWeight: "bold", color: "#333333" },
});
