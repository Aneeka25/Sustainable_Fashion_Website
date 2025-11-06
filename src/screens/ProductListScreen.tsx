import React, { useEffect, useState } from "react";
import {
  FlatList,
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchProducts, Product } from "../api";

const STORAGE_KEY = "@wishlist_products";

export default function ProductListScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await fetchProducts();
      setProducts(data);
      setFiltered(data);
      setLoading(false);

      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) setWishlist(JSON.parse(saved));
    })();
  }, []);

  const toggleWishlist = async (id: string) => {
    let updated: string[];
    if (wishlist.includes(id)) {
      updated = wishlist.filter((pid) => pid !== id);
    } else {
      updated = [...wishlist, id];
    }
    setWishlist(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleSearch = (text: string) => {
    setQuery(text);
    const q = text.toLowerCase();
    if (q === "") {
      setFiltered(products);
    } else {
      setFiltered(
        products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        )
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={{ color: "#065f46", marginTop: 8 }}>
          Loading sustainable products...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🌿 Discover Sustainable Fashion</Text>
        <Pressable
          style={styles.moodBtn}
          onPress={() => navigation.navigate("Moodboard")}
        >
          <Text style={styles.moodBtnText}>
            Moodboard ({wishlist.length})
          </Text>
        </Pressable>
      </View>

      {/* Search Bar */}
      <TextInput
        style={styles.search}
        placeholder="Search by name, brand, or category..."
        placeholderTextColor="#9ca3af"
        value={query}
        onChangeText={handleSearch}
      />

      {/* Product Listing */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.brand}>{item.brand}</Text>
              <Text style={styles.green}>
                🌱 Green Index: {item.greenIndex}/10
              </Text>

              <View style={styles.actions}>
                <Pressable
                  style={[
                    styles.wishlist,
                    wishlist.includes(item.id) && styles.saved,
                  ]}
                  onPress={() => toggleWishlist(item.id)}
                >
                  <Text style={{ color: "white", fontWeight: "600" }}>
                    {wishlist.includes(item.id) ? "💚 Saved" : "🤍 Wishlist"}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.details}
                  onPress={() =>
                    navigation.navigate("ProductDetails", {
                      productId: item.id,
                    })
                  }
                >
                  <Text style={{ color: "#fff", fontWeight: "600" }}>
                    View
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#065f46" },
  moodBtn: { backgroundColor: "#10b981", padding: 8, borderRadius: 8 },
  moodBtnText: { color: "#fff", fontWeight: "600" },
  search: {
    backgroundColor: "#f3f4f6",
    margin: 12,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
    color: "#111827",
  },
  card: {
    margin: 10,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: { width: "100%", height: 220 },
  info: { padding: 10 },
  name: { fontSize: 16, fontWeight: "700", color: "#111827" },
  brand: { color: "#6b7280", marginVertical: 2 },
  green: { color: "#059669", fontWeight: "600" },
  actions: { flexDirection: "row", marginTop: 8, gap: 8 },
  wishlist: {
    backgroundColor: "#374151",
    padding: 8,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  saved: { backgroundColor: "#16a34a" },
  details: {
    backgroundColor: "#2563eb",
    padding: 8,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
