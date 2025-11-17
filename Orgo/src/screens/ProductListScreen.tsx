import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from "../theme";
import apiClient from "../api/apiClient";
import { Product, Variant } from "../types";


const ProductListScreen = ({ route, navigation }: any) => {
  const { categoryId, categoryName } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
    
  
  useEffect(() => {
    loadProducts();
  }, [categoryId]);

  const loadProducts = async () => {
    try {
      const data = await apiClient.getProductsByCategory(categoryId); // backend API
      setProducts(data || []);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const variant: Variant | null = item.defaultVariant;

    if (!variant) {
      console.log("❌ No defaultVariant for:", item.id);
      return null;
    }

    const safeImage =
      variant.images?.length > 0
        ? variant.images[0]
        : "https://via.placeholder.com/300";

    const discount =
      variant.mrp && variant.mrp > variant.price
        ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
        : 0;

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        {/* Product Image */}
        <Image source={{ uri: safeImage }} style={styles.productImage} />

        {/* DISCOUNT BADGE */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}

        {/* Wishlist Button */}
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={async () => {
            await apiClient.toggleWishlist(Number(item.id));
            loadProducts();
          }}
        >
          <Icon
            name={item.isFavorite ? "heart" : "heart-outline"}
            size={18}
            color={item.isFavorite ? COLORS.error : COLORS.textSecondary}
          />
        </TouchableOpacity>

        {/* PRODUCT INFO */}
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Icon name="star" size={12} color={COLORS.warning} />
            <Text style={styles.rating}>{variant.rating || 0}</Text>
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>₹{variant.price}</Text>
            {variant.mrp && (
              <Text style={styles.originalPrice}>₹{variant.mrp}</Text>
            )}
          </View>

          {/* Unit */}
          <Text style={styles.unit}>{variant.variantName}</Text>

          {/* Add Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={async () => {
              await apiClient.addToCart(item.id, variant.id);
            }}
          >
            <Icon name="cart-outline" size={16} color={COLORS.white} />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: SPACING.sm,
  },
  row: {
    justifyContent: "space-between",
  },
  productCard: {
    width: "48%",
    marginBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.backgroundGray,
  },
  discountBadge: {
    position: "absolute",
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.error,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: "bold",
  },
  favoriteButton: {
    position: "absolute",
    top: SPACING.sm,
    right: SPACING.sm,
    width: 28,
    height: 28,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    padding: SPACING.sm,
  },
  productName: {
    fontSize: FONTS.small,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
    height: 34,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  rating: {
    fontSize: FONTS.tiny,
    marginLeft: 2,
    fontWeight: "600",
    color: COLORS.text,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  price: {
    fontSize: FONTS.body,
    fontWeight: "bold",
    color: COLORS.primary,
    marginRight: 4,
  },
  originalPrice: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    textDecorationLine: "line-through",
  },
  unit: {
    fontSize: FONTS.tiny,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  addButton: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: FONTS.small,
    color: COLORS.white,
    fontWeight: "600",
    marginLeft: 6,
  },
  emptyContainer: {
    paddingVertical: 100,
    alignItems: "center",
  },
  emptyEmoji: {
    fontSize: 60,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    marginTop: 10,
  },
});

export default ProductListScreen;
