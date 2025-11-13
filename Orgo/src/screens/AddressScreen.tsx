import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient from '../api/apiClient';
import { Address } from '../types';

const AddressScreen = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const data = await apiClient.getAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Error loading addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Home': return 'home';
      case 'Work': return 'briefcase';
      default: return 'map-marker';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Home': return COLORS.primary;
      case 'Work': return COLORS.secondary;
      default: return COLORS.info;
    }
  };

  const renderAddress = ({ item }: { item: Address }) => (
    <View style={styles.addressCard}>
      <View style={styles.addressHeader}>
        <View style={[styles.typeIconContainer, { backgroundColor: getTypeColor(item.type) + '20' }]}>
          <Icon name={getTypeIcon(item.type)} size={20} color={getTypeColor(item.type)} />
        </View>
        <View style={styles.addressHeaderText}>
          <Text style={styles.addressType}>{item.type}</Text>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>Default</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Icon name="pencil" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.addressName}>{item.name}</Text>
      <Text style={styles.addressText}>{item.address}</Text>
      {item.landmark && (
        <Text style={styles.landmarkText}>Landmark: {item.landmark}</Text>
      )}
      <Text style={styles.addressText}>
        {item.city}, {item.state} - {item.pincode}
      </Text>
      
      <View style={styles.phoneContainer}>
        <Icon name="phone" size={14} color={COLORS.textSecondary} />
        <Text style={styles.phoneText}>{item.phone}</Text>
      </View>

      <View style={styles.addressActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="delete-outline" size={18} color={COLORS.error} />
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
        
        {!item.isDefault && (
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="check-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.defaultButtonText}>Set as Default</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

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
        data={addresses}
        renderItem={renderAddress}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <TouchableOpacity style={styles.addAddressButton}>
            <Icon name="plus-circle" size={24} color={COLORS.primary} />
            <Text style={styles.addAddressText}>Add New Address</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📍</Text>
            <Text style={styles.emptyTitle}>No addresses saved</Text>
            <Text style={styles.emptyText}>Add your first delivery address</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundGray,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.md,
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  addAddressText: {
    fontSize: FONTS.body,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginLeft: SPACING.xs,
  },
  addressCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: SIZES.radiusMedium,
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  typeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressHeaderText: {
    flex: 1,
    marginLeft: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressType: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: SPACING.xs,
  },
  defaultBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultText: {
    fontSize: FONTS.tiny,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  editButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    borderRadius: 18,
  },
  addressName: {
    fontSize: FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  addressText: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    marginBottom: 2,
    lineHeight: 18,
  },
  landmarkText: {
    fontSize: FONTS.small,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  phoneText: {
    fontSize: FONTS.small,
    color: COLORS.text,
    fontWeight: '600',
    marginLeft: 4,
  },
  addressActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  deleteText: {
    fontSize: FONTS.small,
    color: COLORS.error,
    fontWeight: '600',
    marginLeft: 4,
  },
  defaultButtonText: {
    fontSize: FONTS.small,
    color: COLORS.success,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONTS.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});

export default AddressScreen;