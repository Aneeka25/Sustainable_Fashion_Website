import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../../App";
import { fetchProducts, getRecommendations, Product } from "../api";

type DetailsRouteProp = RouteProp<RootStackParamList, "ProductDetails">;

export default function ProductDetailsScreen() {
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation();
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const all = await fetchProducts();
      const found = all.find((p) => p.id === productId);
      setProduct(found || null);
      const recs = await getRecommendations(productId);
      setRecommendations(recs);
      setLoading(false);
    })();
  }, [productId]);

  if (loading || !product) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.title}>{product.name}</Text>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.greenIndex}>🌿 Green Index: {product.greenIndex}/10</Text>
        <Text style={styles.description}>
          {product.badges || "Sustainable fashion product crafted with eco-conscious materials."}
        </Text>
        <Text style={styles.sectionTitle}>Material:</Text>
        <Text>{product.material}</Text>
        <Text style={styles.sectionTitle}>Certification:</Text>
        <Text>{product.certification}</Text>

        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
      </View>

      <View style={styles.recommendationSection}>
        <Text style={styles.sectionTitle}>You may also like:</Text>
        {recommendations.map((rec) => (
          <Pressable
            key={rec.id}
            onPress={() => navigation.navigate("ProductDetails", { productId: rec.id })}
            style={styles.recommendationCard}
          >
            <Image source={{ uri: rec.imageUrl }} style={styles.recommendationImage} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recommendationName}>{rec.name}</Text>
              <Text style={styles.recommendationBrand}>{rec.brand}</Text>
              <Text style={styles.recommendationScore}>🌿 {rec.greenIndex}/10</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff", flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: 300, resizeMode: "cover" },
  details: { padding: 16 },
  title: { fontSize: 22, fontWeight: "700", color: "#111827" },
  brand: { color: "#6b7280", marginTop: 4 },
  greenIndex: { marginTop: 6, color: "green", fontWeight: "bold" },
  description: { marginTop: 12, color: "#333" },
  sectionTitle: { marginTop: 16, fontWeight: "600", color: "#111" },
  backBtn: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#111827",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  backBtnText: { color: "#fff" },
  recommendationSection: { marginTop: 20, paddingHorizontal: 16 },
  recommendationCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },
  recommendationImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: "#f3f4f6",
  },
  recommendationName: { fontWeight: "600", color: "#111827" },
  recommendationBrand: { color: "#6b7280", fontSize: 12 },
  recommendationScore: { color: "green", fontWeight: "600", fontSize: 12 },
});
