import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function Profile({ navigation, onLogout }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [notifications, setNotifications] = useState({
    orderStatuses: true,
    passwordChanges: true,
    specialOffers: true,
    newsletter: true,
  });

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem("userProfile");
      if (stored) {
        const data = JSON.parse(stored);
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setEmail(data.email || "");
        setPhoneNumber(data.phoneNumber || "");
        setAvatar(data.avatar || null);
        if (data.notifications) setNotifications(data.notifications);
      }
    })();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatar(result.assets.at(0).uri);
    }
  };

  const removeImage = () => {
    setAvatar(null);
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveChanges = async () => {
    const updatedData = {
      firstName,
      lastName,
      email,
      phoneNumber,
      avatar,
      notifications,
    };
    await AsyncStorage.setItem("userProfile", JSON.stringify(updatedData));
    Alert.alert("Saved", "Your profile changes have been saved.");
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    onLogout();
  };

  const getInitials = () => {
    const first = firstName ? firstName.charAt(0) : "";
    const last = lastName ? lastName.charAt(0) : "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Image
          source={require("../assets/images/little-lemon-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.smallAvatar} />
        ) : (
          <View style={styles.smallAvatarPlaceholder}>
            <Text style={styles.smallInitials}>{getInitials()}</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Personal information</Text>

        {/* Avatar Section */}
        <Text style={styles.label}>Avatar</Text>
        <View style={styles.avatarRow}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.largeAvatar} />
          ) : (
            <View style={styles.largeAvatarPlaceholder}>
              <Text style={styles.largeInitials}>{getInitials()}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.changeBtn} onPress={pickImage}>
            <Text style={styles.changeBtnText}>Change</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.removeBtn} onPress={removeImage}>
            <Text style={styles.removeBtnText}>Remove</Text>
          </TouchableOpacity>
        </View>

        {/* Input Fields */}
        <Text style={styles.label}>First name</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
        />

        <Text style={styles.label}>Last name</Text>
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Phone number</Text>
        <TextInput
          style={styles.input}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          placeholder="(217) 555-0113"
        />

        {/* Email Notifications */}
        <Text style={styles.subHeader}>Email notifications</Text>
        {[
          { key: "orderStatuses", label: "Order statuses" },
          { key: "passwordChanges", label: "Password changes" },
          { key: "specialOffers", label: "Special offers" },
          { key: "newsletter", label: "Newsletter" },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            style={styles.checkboxRow}
            onPress={() => toggleNotification(item.key)}
          >
            <View
              style={[
                styles.checkbox,
                notifications[item.key] && styles.checkboxChecked,
              ]}
            >
              {notifications[item.key] && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </View>
            <Text style={styles.checkboxLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}

        {/* Action Buttons */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Log out</Text>
        </TouchableOpacity>

        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.discardBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.discardBtnText}>Discard changes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveChanges}>
            <Text style={styles.saveBtnText}>Save changes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#495E57",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  logo: { width: 160, height: 40 },
  smallAvatar: { width: 38, height: 38, borderRadius: 19 },
  smallAvatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#62D6C4",
    alignItems: "center",
    justifyContent: "center",
  },
  smallInitials: { color: "#FFF", fontWeight: "bold" },
  card: {
    margin: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666666",
    marginTop: 12,
    marginBottom: 4,
  },
  avatarRow: { flexDirection: "row", alignItems: "center", marginVertical: 8 },
  largeAvatar: { width: 70, height: 70, borderRadius: 35 },
  largeAvatarPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#62D6C4",
    alignItems: "center",
    justifyContent: "center",
  },
  largeInitials: { color: "#FFF", fontSize: 24, fontWeight: "bold" },
  changeBtn: {
    backgroundColor: "#495E57",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 16,
  },
  changeBtnText: { color: "#FFFFFF", fontWeight: "bold" },
  removeBtn: {
    borderWidth: 1,
    borderColor: "#495E57",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 12,
  },
  removeBtnText: { color: "#495E57", fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: "#333333",
  },
  subHeader: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333333",
    marginTop: 20,
    marginBottom: 10,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#495E57",
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: "#495E57" },
  checkmark: { color: "#FFFFFF", fontSize: 14, fontWeight: "bold" },
  checkboxLabel: { fontSize: 15, color: "#333333" },
  logoutBtn: {
    backgroundColor: "#F4CE14",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 24,
  },
  logoutBtnText: { fontSize: 16, fontWeight: "bold", color: "#333333" },
  bottomActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  discardBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#495E57",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  discardBtnText: { color: "#495E57", fontWeight: "bold" },
  saveBtn: {
    flex: 1,
    backgroundColor: "#495E57",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 8,
  },
  saveBtnText: { color: "#FFFFFF", fontWeight: "bold" },
});
