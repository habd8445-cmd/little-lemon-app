import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";

import {
    Animated,
    Dimensions,
    FlatList,
    Image,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import {
    createTable,
    filterByQueryAndCategories,
    getMenuItems,
    saveMenuItems,
} from "../utils/database";

// API
const API_URL =
  "https://raw.githubusercontent.com" +
  "/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json";

const HERO_IMAGE_URL =
  "https://raw.githubusercontent.com" +
  "/Meta-Mobile-Developer-PC/Working-With-Data-API/main/images/bruschetta.jpg";

const CATEGORIES = ["Starters", "Mains", "Desserts"];

export default function Home({ navigation }) {
  // =========================
  // States
  // =========================

  const [menuData, setMenuData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    avatar: null,
  });

  // Search animation
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchWidth = useRef(new Animated.Value(60)).current;
  const searchInputRef = useRef(null);

  const expandedWidth = Dimensions.get("window").width - 32;

  // =========================
  // Search Animation
  // =========================

  useEffect(() => {
    Animated.spring(searchWidth, {
      toValue: isSearchOpen ? expandedWidth : 60,
      useNativeDriver: false,
      tension: 60,
      friction: 10,
    }).start(({ finished }) => {
      if (finished && isSearchOpen) {
        searchInputRef.current?.focus();
      }
    });

    if (!isSearchOpen) {
      Keyboard.dismiss();
    }
  }, [isSearchOpen, expandedWidth, searchWidth]);

  // =========================
  // Load User Profile
  // =========================

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        try {
          const stored = await AsyncStorage.getItem("userProfile");

          if (stored) {
            setProfile(JSON.parse(stored));
          }
        } catch (error) {
          console.error("Error loading profile:", error);
        }
      };

      loadProfile();
    }, []),
  );

  // =========================
  // Load Menu Data
  // =========================

  useEffect(() => {
    const loadMenu = async () => {
      try {
        await createTable();

        let items = await getMenuItems();

        if (!items.length) {
          const response = await fetch(API_URL);

          if (!response.ok) {
            throw new Error("Failed to fetch menu data");
          }

          const json = await response.json();

          items = json.menu.map((item, index) => ({
            id: index + 1,
            name: item.name,
            price: item.price,
            description: item.description,
            image: item.image,
            category: item.category,
          }));

          await saveMenuItems(items);
        }

        setMenuData(items);
      } catch (error) {
        console.error("Error loading menu:", error);
      }
    };

    loadMenu();
  }, []);

  // =========================
  // Search & Category Filter
  // =========================

  useEffect(() => {
    let isActive = true;

    const activeCats =
      selectedCategories.length > 0 ? selectedCategories : CATEGORIES;

    const timeout = setTimeout(async () => {
      try {
        const filtered = await filterByQueryAndCategories(
          searchQuery,
          activeCats,
        );

        if (isActive) {
          setMenuData(filtered);
        }
      } catch (error) {
        console.error("Error filtering menu:", error);
      }
    }, 300);

    return () => {
      isActive = false;
      clearTimeout(timeout);
    };
  }, [searchQuery, selectedCategories]);

  // =========================
  // Toggle Category
  // =========================

  const toggleCategory = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  // =========================
  // Search Controls
  // =========================

  const toggleSearch = () => {
    setIsSearchOpen((prev) => !prev);
  };

  const closeSearch = () => {
    setSearchQuery("");
    setIsSearchOpen(false);
    Keyboard.dismiss();
  };

  // =========================
  // User Initials
  // =========================

  const getInitials = () => {
    const first = profile.firstName ? profile.firstName.charAt(0) : "";

    const last = profile.lastName ? profile.lastName.charAt(0) : "";

    return (first + last).toUpperCase() || "U";
  };

  // =========================
  // Menu Images
  // =========================

  const getMenuImage = (imageName) => {
    switch (imageName) {
      case "pasta.jpg":
        return require("../assets/images/t_pasta.jpg");

      case "lemonDessert.jpg":
        return require("../assets/images/t_lemonDesssert.jpg");

      default:
        return {
          uri:
            "https://raw.githubusercontent.com" +
            `/Meta-Mobile-Developer-PC/Working-With-Data-API/main/images/${imageName}`,
        };
    }
  };

  // =========================
  // Render Menu Item
  // =========================

  const renderMenuItem = ({ item }) => (
    <View style={styles.menuItem}>
      <View style={styles.menuTextContainer}>
        <Text style={styles.itemName}>{item.name}</Text>

        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <Text style={styles.itemPrice}>${Number(item.price).toFixed(2)}</Text>
      </View>

      <Image
        source={getMenuImage(item.image)}
        style={styles.itemImage}
        resizeMode="cover"
      />
    </View>
  );

  // =========================
  // UI
  // =========================

  return (
    <View style={styles.container}>
      {/* 1. Header */}

      <View style={styles.header}>
        <View style={{ width: 40 }} />

        <Image
          source={require("../assets/images/little-lemon-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          {profile.avatar ? (
            <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitials}>{getInitials()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* 2. Hero Section */}

      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>Little Lemon</Text>

        <Text style={styles.heroSubtitle}>Chicago</Text>

        <View style={styles.heroRow}>
          <Text style={styles.heroText}>
            We are a family owned Mediterranean restaurant, focused on
            traditional recipes served with a modern twist.
          </Text>

          <Image
            source={{ uri: HERO_IMAGE_URL }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        {/* 3. Animated Circular Search */}

        <Animated.View style={[styles.searchContainer, { width: searchWidth }]}>
          {/* Search Icon Button */}

          <TouchableOpacity
            style={styles.searchButton}
            activeOpacity={0.8}
            onPress={toggleSearch}
          >
            <View style={styles.searchIconCircle}>
              <View style={styles.searchIconHandle} />
            </View>
          </TouchableOpacity>

          {/* Search Input */}

          {isSearchOpen && (
            <>
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                placeholder="Search menu..."
                placeholderTextColor="#666666"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />

              {/* Close Button */}

              <TouchableOpacity
                style={styles.closeSearch}
                onPress={closeSearch}
                activeOpacity={0.7}
              >
                <Text style={styles.closeSearchText}>×</Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </View>

      {/* 4. Categories */}

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>ORDER FOR DELIVERY!</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategories.includes(category);

            return (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  isSelected && styles.categoryButtonSelected,
                ]}
                onPress={() => toggleCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 5. Food Menu List */}

      <FlatList
        data={menuData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMenuItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 20,
        }}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

// =========================
// Styles
// =========================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header

  header: {
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    width: 170,
    height: 40,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  avatarPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#62D6C4",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarInitials: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  // Hero Section

  heroSection: {
    backgroundColor: "#495E57",
    padding: 16,
  },

  heroTitle: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#F4CE14",
  },

  heroSubtitle: {
    fontSize: 24,
    color: "#FFFFFF",
    marginBottom: 8,
  },

  heroRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  heroText: {
    flex: 1,
    color: "#EDEFEE",
    fontSize: 14,
    lineHeight: 20,
    paddingRight: 10,
  },

  heroImage: {
    width: 115,
    height: 120,
    borderRadius: 12,
    backgroundColor: "#EDEFEE",
  },

  // Search Container

  searchContainer: {
    height: 60,
    backgroundColor: "#EDEFEE",
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    overflow: "hidden",
    alignSelf: "flex-start",
  },

  searchButton: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },

  // Magnifying Glass

  searchIconCircle: {
    width: 23,
    height: 23,
    borderWidth: 4,
    borderColor: "#333333",
    borderRadius: 12,
    position: "relative",
  },

  searchIconHandle: {
    position: "absolute",
    width: 11,
    height: 4,
    backgroundColor: "#333333",
    borderRadius: 2,
    right: -8,
    bottom: -5,
    transform: [{ rotate: "45deg" }],
  },

  // Search Input

  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: "#333333",
    paddingHorizontal: 8,
  },

  closeSearch: {
    width: 40,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },

  closeSearchText: {
    fontSize: 26,
    color: "#495E57",
  },

  // Categories

  categoriesSection: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EDEFEE",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 10,
  },

  categoryButton: {
    backgroundColor: "#EDEFEE",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginRight: 10,
  },

  categoryButtonSelected: {
    backgroundColor: "#495E57",
  },

  categoryText: {
    fontWeight: "bold",
    color: "#495E57",
  },

  categoryTextSelected: {
    color: "#FFFFFF",
  },

  // Menu Items

  menuItem: {
    flexDirection: "row",
    paddingVertical: 14,
    alignItems: "center",
  },

  menuTextContainer: {
    flex: 1,
    paddingRight: 12,
  },

  itemName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 4,
  },

  itemDescription: {
    fontSize: 14,
    color: "#495E57",
    marginBottom: 6,
  },

  itemPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#495E57",
  },

  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#EDEFEE",
  },

  separator: {
    height: 1,
    backgroundColor: "#EDEFEE",
  },
});
