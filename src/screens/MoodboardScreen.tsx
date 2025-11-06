import React, { useEffect, useState } from "react";
import { FlatList, Image, Text, View, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchProducts, Product } from "../api";

const STORAGE_KEY = "@wishlist_products";

export default function MoodboardScreen() {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [totalGreen, setTotalGreen] = useState(0);

  useEffect(() => {
    (async () => {
      const all = await fetchProducts();
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const ids = JSON.parse(saved);
        const list = all.filter((p) => ids.includes(p.id));
        setWishlist(list);
        setTotalGreen(list.reduce((sum, p) => sum + p.greenIndex, 0));
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💚 My Moodboard</Text>
      <Text style={styles.sub}>Your sustainability footprint summary:</Text>

      <View style={styles.greenBox}>
        <Text style={styles.greenScore}>Total Green Score: {totalGreen}</Text>
        <Text style={styles.greenStatus}>
          {
            totalGreen < 20
              ? "😬 Low Sustainability"
              : totalGreen < 50
              ? "🙂 Moderate Sustainability"
              : "🌿 Excellent Sustainable Choices!"
          }
        </Text>
      </View>

      <FlatList
        data={wishlist}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ padding: 12 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.index}>🌱 {item.greenIndex}/10</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { fontSize: 22, fontWeight: "800", margin: 12 },
  sub: { color: "#6b7280", marginHorizontal: 12, marginBottom: 10 },
  greenBox: {
    backgroundColor: "#ecfdf5",
    padding: 10,
    margin: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#10b981",
  },
  greenScore: { color: "#065f46", fontSize: 18, fontWeight: "700" },
  greenStatus: { marginTop: 4, fontWeight: "600", color: "#065f46" },
  card: {
    width: "48%",
    marginBottom: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    overflow: "hidden",
  },
  image: { width: "100%", height: 140 },
  name: { fontSize: 12, fontWeight: "600", margin: 6 },
  index: { marginLeft: 6, color: "#16a34a", fontWeight: "700" },
});
