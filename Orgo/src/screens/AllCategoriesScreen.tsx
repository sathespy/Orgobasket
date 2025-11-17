import React from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SPACING, FONTS, SIZES, SHADOWS } from "../theme";

const AllCategoriesScreen = ({ route, navigation }: any) => {
  const { categories } = route.params || { categories: [] };

  const renderCategory = ({ item }: any) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate("ProductList", {
            categoryId: item.id,
            categoryName: item.name,
          })
        }
      >
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={styles.details}>
          <Text style={styles.title}>{item.name}</Text>

          <View style={styles.bottomRow}>
            <Text style={styles.count}>{item.productCount} Products</Text>
            <Icon name="chevron-right" size={22} color={COLORS.textSecondary} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCategory}
        contentContainerStyle={{ padding: SPACING.md }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    overflow: "hidden",
    ...SHADOWS.small,
  },
  image: {
    width: 90,
    height: 90,
  },
  details: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: "center",
  },
  title: {
    fontSize: FONTS.body,
    fontWeight: "600",
    color: COLORS.text,
  },
  count: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
  },
  bottomRow: {
    flexDirection: "row",
    marginTop: 6,
    justifyContent: "space-between",
    alignItems: "center",
  },
});

export default AllCategoriesScreen;
