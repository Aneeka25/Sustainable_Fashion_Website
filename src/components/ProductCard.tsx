import React from "react";
import { Card, Text } from "react-native-paper";
import { Product } from "../api";

export default function ProductCard({
  item,
  onPress,
}: {
  item: Product;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} mode="elevated" style={{ margin: 10, borderRadius: 14, overflow: "hidden" }}>
      <Card.Cover source={{ uri: item.imageUrl }} style={{ height: 180 }} />
      <Card.Content>
        <Text variant="titleMedium" numberOfLines={1} style={{ fontWeight: "700", marginTop: 8 }}>
          {item.name}
        </Text>
        <Text variant="bodySmall" numberOfLines={1} style={{ color: "#6b7280", marginTop: 2 }}>
          {item.brand}
        </Text>
        <Text variant="labelMedium" style={{
          alignSelf: "flex-start",
          marginTop: 8,
          paddingHorizontal: 8,
          paddingVertical: 4,
          backgroundColor: "#e6f4ea",
          color: "#065f46",
          borderRadius: 999,
          fontWeight: "700",
        }}>
          🌿 {item.greenIndex}/10
        </Text>
      </Card.Content>
    </Card>
  );
}
