import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from '../theme';
import apiClient, { deleteAddress, saveAddress } from '../api/apiClient';
import { Address } from '../types';

const AddressScreen = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState<Partial<Address> | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const data = await apiClient.getAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Error loading addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editingAddress) return;
    try {
      const user = await apiClient.getCurrentUser();
      if (!user) throw new Error("User not found");
      await saveAddress(user.id, editingAddress as Address);
      Alert.alert('Success', 'Address saved successfully!');
      setEditingAddress(null);
      setIsAdding(false);
      loadAddresses();
    } catch (error) {
      console.error('Save address error:', error);
      Alert.alert('Error', 'Failed to save address.');
    }
  };

  const handleDelete = (addressId: string) => {
    Alert.alert('Delete Address', 'Are you sure you want to delete this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const user = await apiClient.getCurrentUser();
            if (!user) throw new Error("User not found");
            await deleteAddress(user.id, addressId);
            Alert.alert('Success', 'Address deleted.');
            loadAddresses();
          } catch (error) {
            console.error('Delete address error:', error);
            Alert.alert('Error', 'Failed to delete address.');
          }
        },
      },
    ]);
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
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setEditingAddress(item)}
        >
          <Icon name="pencil" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.addressName}>{item.name}</Text>
      <Text style={styles.addressText}>{item.address}</Text>
      <Text style={styles.addressText}>{item.addressLine}</Text>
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
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDelete(String(item.id))}
        >
          <Icon name="delete-outline" size={18} color={COLORS.error} />
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
        
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Set Default', 'This functionality is coming soon!')}
          >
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
        onRefresh={loadAddresses}
        refreshing={loading}
        ListHeaderComponent={
          <TouchableOpacity style={styles.addAddressButton} onPress={() => {
            setIsAdding(true);
            setEditingAddress({ address: '', city: '', state: '', pincode: '', type: 'Home' });
          }}>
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

      <Modal
        visible={!!editingAddress}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setEditingAddress(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{isAdding ? 'Add New Address' : 'Edit Address'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Address Line"
              value={editingAddress?.addressLine || ''}
              onChangeText={(text) => setEditingAddress({ ...editingAddress, addressLine: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="City"
              value={editingAddress?.city}
              onChangeText={(text) => setEditingAddress({ ...editingAddress, city: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="State"
              value={editingAddress?.state}
              onChangeText={(text) => setEditingAddress({ ...editingAddress, state: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Pincode"
              keyboardType="numeric"
              value={editingAddress?.pincode}
              onChangeText={(text) => setEditingAddress({ ...editingAddress, pincode: text })}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => {
                setEditingAddress(null);
                setIsAdding(false);
              }}>
                <Text style={[styles.modalButtonText, { color: COLORS.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSave}>
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    ...SHADOWS.large,
  },
  modalTitle: {
    fontSize: FONTS.h3,
    fontWeight: 'bold',
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  input: {
    height: SIZES.input,
    backgroundColor: COLORS.backgroundGray,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    marginLeft: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: COLORS.divider,
    marginRight: SPACING.sm,
  },
  modalButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});

export default AddressScreen;