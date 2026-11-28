import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
  Animated,
  Image
} from 'react-native';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { Vehicle, VehicleType, VehicleStatus } from '../types';
import { Base64Image } from '../components/Base64Image';
import { getPresetForType } from '../theme/presetImages';

interface AddVehicleScreenProps {
  vehicleToEdit?: Vehicle | null;
  onBack: () => void;
  onSuccess: () => void;
}

export const AddVehicleScreen: React.FC<AddVehicleScreenProps> = ({
  vehicleToEdit,
  onBack,
  onSuccess
}) => {
  const isEditing = !!vehicleToEdit;

  // 1. Seller / Previous Owner Details (Purchased From)
  const [sellerName, setSellerName] = useState(vehicleToEdit?.seller_name || '');
  const [sellerPhone, setSellerPhone] = useState(vehicleToEdit?.seller_phone || '');

  // 2. Vehicle Identity & Classification
  const [name, setName] = useState(vehicleToEdit?.vehicle_name || '');
  const [brand, setBrand] = useState(vehicleToEdit?.brand || '');
  const [modelYear, setModelYear] = useState(vehicleToEdit?.model_year ? String(vehicleToEdit.model_year) : '2023');
  const [regNumber, setRegNumber] = useState(vehicleToEdit?.registration_number || '');
  const [vehicleType, setVehicleType] = useState<VehicleType>(vehicleToEdit?.vehicle_type || 'Cars');

  // 3. Pricing & Agent Commission
  const [boughtPrice, setBoughtPrice] = useState(vehicleToEdit?.bought_price ? String(vehicleToEdit.bought_price) : '');
  const [priceCode, setPriceCode] = useState(vehicleToEdit?.price_code || '');
  const [sellingPrice, setSellingPrice] = useState(vehicleToEdit?.selling_price ? String(vehicleToEdit.selling_price) : '');
  const [commissionAmount, setCommissionAmount] = useState(
    vehicleToEdit?.commission_amount ? String(vehicleToEdit.commission_amount) : ''
  );
  const [commissionAgentName, setCommissionAgentName] = useState(vehicleToEdit?.commission_agent_name || '');

  // 4. Vehicle Condition & Document Checkboxes
  const [hasBattery, setHasBattery] = useState<boolean>(
    vehicleToEdit?.has_battery !== undefined ? Boolean(vehicleToEdit.has_battery) : true
  );
  const [hasInsurance, setHasInsurance] = useState<boolean>(
    vehicleToEdit?.has_insurance !== undefined ? Boolean(vehicleToEdit.has_insurance) : false
  );
  const [hasFc, setHasFc] = useState<boolean>(
    vehicleToEdit?.has_fc !== undefined ? Boolean(vehicleToEdit.has_fc) : false
  );
  const [hasRc, setHasRc] = useState<boolean>(
    vehicleToEdit?.has_rc !== undefined ? Boolean(vehicleToEdit.has_rc) : false
  );
  const [rcImageBase64, setRcImageBase64] = useState<string | null>(vehicleToEdit?.rc_image_base64 || null);

  // 5. Multi-Photo Array (Up to 3 photos max)
  const parseInitialPhotos = (): string[] => {
    if (vehicleToEdit?.images && Array.isArray(vehicleToEdit.images) && vehicleToEdit.images.length > 0) {
      return vehicleToEdit.images.slice(0, 3);
    }
    if (vehicleToEdit?.images_json) {
      try {
        const parsed = JSON.parse(vehicleToEdit.images_json);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 3);
      } catch (e) {}
    }
    if (vehicleToEdit?.image_base64) {
      return [vehicleToEdit.image_base64];
    }
    return [getPresetForType('Cars', 'Car')];
  };

  const [photos, setPhotos] = useState<string[]>(parseInitialPhotos());
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(0);

  // Status & Notes
  const [status, setStatus] = useState<VehicleStatus>(vehicleToEdit?.status || 'AVAILABLE');
  const [notes, setNotes] = useState(vehicleToEdit?.notes || '');

  const [loading, setLoading] = useState(false);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [activeSlotTarget, setActiveSlotTarget] = useState<number>(0);

  // Request Android Camera Permission
  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Access Required',
          message: 'Mani Auto Consulting requires camera access to take vehicle photos.',
          buttonNeutral: 'Ask Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'Grant Permission'
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Camera permission request error:', err);
      return false;
    }
  };

  // Ultra-Fast Optimized Image Compression Options (720p, 50% JPEG quality)
  // Yields ~25KB-35KB per photo (80%+ size reduction) with crisp visual clarity on mobile screens
  const imagePickerOptions = {
    mediaType: 'photo' as const,
    includeBase64: true,
    quality: 0.5 as const,
    maxWidth: 720,
    maxHeight: 720
  };

  // Launch Camera for Vehicle Photo
  const handleLaunchCameraForSlot = async (slotIndex: number) => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Camera Permission Needed', 'Please grant camera permission to take vehicle photos.');
      return;
    }

    setImageProcessing(true);
    try {
      const result: ImagePickerResponse = await launchCamera({
        ...imagePickerOptions,
        cameraType: 'back',
        saveToPhotos: false
      });

      if (!result.didCancel && result.assets && result.assets[0]?.base64) {
        const fullBase64 = `data:image/jpeg;base64,${result.assets[0].base64}`;
        updatePhotoSlot(slotIndex, fullBase64);
      }
    } catch (e: any) {
      console.error('Launch camera error:', e);
      Alert.alert('Camera Error', 'Could not access camera.');
    } finally {
      setImageProcessing(false);
    }
  };

  // Launch Gallery for Vehicle Photo
  const handleLaunchGalleryForSlot = async (slotIndex: number) => {
    setImageProcessing(true);
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        ...imagePickerOptions,
        selectionLimit: 1
      });

      if (!result.didCancel && result.assets && result.assets[0]?.base64) {
        const fullBase64 = `data:image/jpeg;base64,${result.assets[0].base64}`;
        updatePhotoSlot(slotIndex, fullBase64);
      }
    } catch (e: any) {
      console.error('Launch gallery error:', e);
      Alert.alert('Gallery Error', 'Could not open photo gallery.');
    } finally {
      setImageProcessing(false);
    }
  };

  // Handle Photo Slot Actions (Camera or Gallery Choice)
  const openPhotoSourcePicker = (slotIndex: number) => {
    Alert.alert(
      `Vehicle Photo ${slotIndex + 1}`,
      'Choose image source for this vehicle photo slot (Max 3 photos):',
      [
        { text: '📷 Take Live Camera Photo', onPress: () => handleLaunchCameraForSlot(slotIndex) },
        { text: '🖼️ Choose from Gallery', onPress: () => handleLaunchGalleryForSlot(slotIndex) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const updatePhotoSlot = (slotIndex: number, base64: string) => {
    setPhotos(prev => {
      const next = [...prev];
      if (slotIndex < next.length) {
        next[slotIndex] = base64;
      } else {
        next.push(base64);
      }
      return next.slice(0, 3);
    });
    setSelectedPhotoIndex(slotIndex);
  };

  const removePhotoSlot = (slotIndex: number) => {
    setPhotos(prev => {
      const next = prev.filter((_, idx) => idx !== slotIndex);
      return next.length > 0 ? next : [getPresetForType(vehicleType, name || 'Car')];
    });
    setSelectedPhotoIndex(0);
  };

  // Launch Camera or Gallery for RC Book Image
  const handleUploadRcBook = async () => {
    Alert.alert(
      'RC Book Document Photo',
      'Upload a clear photo of the Registration Certificate (RC Book):',
      [
        {
          text: '📷 Take Photo',
          onPress: async () => {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) return;
            const res = await launchCamera({ ...imagePickerOptions, cameraType: 'back' });
            if (!res.didCancel && res.assets && res.assets[0]?.base64) {
              setRcImageBase64(`data:image/jpeg;base64,${res.assets[0].base64}`);
            }
          }
        },
        {
          text: '🖼️ Gallery',
          onPress: async () => {
            const res = await launchImageLibrary({ ...imagePickerOptions, selectionLimit: 1 });
            if (!res.didCancel && res.assets && res.assets[0]?.base64) {
              setRcImageBase64(`data:image/jpeg;base64,${res.assets[0].base64}`);
            }
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  // Auto-generate MV-Cipher Price Code
  const handleGenerateCipher = () => {
    if (!boughtPrice) {
      Alert.alert('Enter Bought Price First', 'Enter vehicle acquisition cost to generate price code.');
      return;
    }
    const val = Number(boughtPrice);
    const targetQuote = sellingPrice ? Number(sellingPrice) : Math.round(val * 1.25);
    let code = '';
    if (targetQuote >= 100000) {
      const inLakhs = (targetQuote / 100000).toFixed(2);
      code = `MV-${inLakhs}L`;
    } else {
      const inK = Math.round(targetQuote / 1000);
      code = `MV-${inK}K`;
    }
    setPriceCode(code);
  };

  // Calculate Net Deal Margin
  const calculateMargin = () => {
    const buy = parseFloat(boughtPrice) || 0;
    const sell = parseFloat(sellingPrice) || 0;
    const comm = parseFloat(commissionAmount) || 0;
    if (sell === 0 || buy === 0) return null;
    return sell - buy - comm;
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter Vehicle Name.');
      return;
    }
    if (!boughtPrice || isNaN(Number(boughtPrice))) {
      Alert.alert('Required Field', 'Please enter a valid Bought Price.');
      return;
    }

    setLoading(true);

    try {
      const primaryPhoto = photos.length > 0 ? photos[0] : null;

      const payload: Partial<Vehicle> = {
        vehicle_name: name.trim(),
        brand: brand.trim() || null,
        model_year: modelYear ? parseInt(modelYear, 10) : null,
        registration_number: regNumber.trim().toUpperCase() || null,
        vehicle_type: vehicleType,
        bought_price: parseFloat(boughtPrice),
        price_code: priceCode.trim() || undefined,
        selling_price: sellingPrice ? parseFloat(sellingPrice) : null,
        status,
        seller_name: sellerName.trim() || null,
        seller_phone: sellerPhone.trim() || null,
        commission_amount: commissionAmount ? parseFloat(commissionAmount) : 0,
        commission_agent_name: commissionAgentName.trim() || null,
        has_battery: hasBattery ? 1 : 0,
        has_insurance: hasInsurance ? 1 : 0,
        has_fc: hasFc ? 1 : 0,
        has_rc: hasRc ? 1 : 0,
        rc_image_base64: hasRc ? rcImageBase64 : null,
        image_base64: photos.length > 0 ? null : primaryPhoto,
        images: photos,
        notes: notes.trim() || null
      };

      if (isEditing && vehicleToEdit) {
        await api.updateVehicle(vehicleToEdit.id, payload);
        Alert.alert('Success', 'Vehicle record updated successfully.');
      } else {
        await api.createVehicle(payload);
        Alert.alert('Success', 'Vehicle added to showroom inventory.');
      }
      onSuccess();
    } catch (err: any) {
      console.error('Save vehicle error:', err);
      Alert.alert('Error', err.message || 'Failed to save vehicle details.');
    } finally {
      setLoading(false);
    }
  };

  const categoryOptions: VehicleType[] = [
    'Cars',
    'Two Wheelers',
    'JCB / Earth Movers',
    'Tractors',
    'Pickup',
    'Tippers',
    'Trucks',
    'Buses',
    'Vans',
    'Special Vehicles'
  ];

  const netMargin = calculateMargin();

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerSub}>MANI AUTO COUNSALTING</Text>
          <Text style={styles.headerTitle}>{isEditing ? 'Edit Vehicle Stock' : 'Add Vehicle to Stock'}</Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>{isEditing ? 'Update' : 'Save'}</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Multi-Photo Carousel & Upload Slots (1, 2, 3 Max) */}
        <View style={styles.photoContainer}>
          <View style={styles.photoHeaderRow}>
            <Text style={styles.photoSectionLabel}>VEHICLE PHOTOS (MAX 3 IMAGES • COMPRESSED)</Text>
            <Text style={styles.photoCountBadge}>{photos.length}/3 Photos</Text>
          </View>

          {/* Large Main Photo Preview */}
          <View style={styles.mainPreviewBox}>
            <Base64Image
              base64String={photos[selectedPhotoIndex] || photos[0]}
              style={styles.mainPreviewImage}
              vehicleType={vehicleType}
              brand={brand}
            />
            {imageProcessing && (
              <View style={styles.imageProcessingOverlay}>
                <ActivityIndicator color="#FFFFFF" size="large" />
                <Text style={styles.imageProcessingText}>Compressing photo for fast upload...</Text>
              </View>
            )}
          </View>

          {/* 3 Horizontal Photo Slots Row */}
          <View style={styles.photoSlotsRow}>
            {[0, 1, 2].map(slotIndex => {
              const photo = photos[slotIndex];
              const isSelected = selectedPhotoIndex === slotIndex;
              return (
                <View key={slotIndex} style={[styles.photoSlotCard, isSelected && styles.photoSlotCardSelected]}>
                  {photo ? (
                    <TouchableOpacity
                      style={styles.slotImageTouchable}
                      onPress={() => setSelectedPhotoIndex(slotIndex)}
                      activeOpacity={0.8}
                    >
                      <Image source={{ uri: photo }} style={styles.slotThumbnail} resizeMode="cover" />
                      <View style={styles.slotBadge}>
                        <Text style={styles.slotBadgeText}>Slot {slotIndex + 1}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.slotRemoveBtn}
                        onPress={() => removePhotoSlot(slotIndex)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Text style={styles.slotRemoveBtnText}>✕</Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.slotEmptyTouchable}
                      onPress={() => openPhotoSourcePicker(slotIndex)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.slotPlusIcon}>+</Text>
                      <Text style={styles.slotEmptyText}>Add Photo {slotIndex + 1}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>

          {/* Quick Upload Buttons */}
          <View style={styles.photoActionsRow}>
            <TouchableOpacity
              style={styles.actionBtnCamera}
              onPress={() => openPhotoSourcePicker(photos.length < 3 ? photos.length : selectedPhotoIndex)}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnCameraText}>📷 Take Live Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtnGallery}
              onPress={() => handleLaunchGalleryForSlot(photos.length < 3 ? photos.length : selectedPhotoIndex)}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnGalleryText}>🖼️ Device Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION 1: PURCHASED FROM / PREVIOUS OWNER (ABOVE VEHICLE IDENTITY AS REQUESTED) */}
        <View style={styles.formCard}>
          <Text style={styles.cardHeader}>1. PURCHASED FROM (PREVIOUS OWNER DETAILS)</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>SELLER / PREVIOUS OWNER NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Kabilan, Ramesh Kumar"
              placeholderTextColor="#94A3B8"
              value={sellerName}
              onChangeText={setSellerName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>SELLER PHONE NUMBER</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 9876543210"
              placeholderTextColor="#94A3B8"
              value={sellerPhone}
              onChangeText={setSellerPhone}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* SECTION 2: VEHICLE IDENTITY & CLASSIFICATION */}
        <View style={styles.formCard}>
          <Text style={styles.cardHeader}>2. VEHICLE IDENTITY & CLASSIFICATION</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>VEHICLE NAME *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Toyota Innova Crysta, Mahindra Bolero Camper"
              placeholderTextColor="#94A3B8"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfCol]}>
              <Text style={styles.label}>BRAND / MAKE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Toyota, Force"
                placeholderTextColor="#94A3B8"
                value={brand}
                onChangeText={setBrand}
              />
            </View>

            <View style={[styles.inputGroup, styles.halfCol]}>
              <Text style={styles.label}>MODEL YEAR</Text>
              <TextInput
                style={styles.input}
                placeholder="2023"
                placeholderTextColor="#94A3B8"
                value={modelYear}
                onChangeText={setModelYear}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>REGISTRATION NUMBER</Text>
            <TextInput
              style={[styles.input, styles.monoInput]}
              placeholder="e.g. TN 24 AB 9901"
              placeholderTextColor="#94A3B8"
              value={regNumber}
              onChangeText={setRegNumber}
              autoCapitalize="characters"
            />
          </View>

          {/* Vehicle Category Chips */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>VEHICLE CATEGORY (A TO Z VISITING CARD)</Text>
            <View style={styles.typeSelector}>
              {categoryOptions.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.typeOption, vehicleType === cat && styles.typeOptionActive]}
                  onPress={() => setVehicleType(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.typeOptionText, vehicleType === cat && styles.typeOptionTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* SECTION 3: PRICING & AGENT COMMISSION */}
        <View style={styles.formCard}>
          <Text style={styles.cardHeader}>3. PRICING & AGENT COMMISSION</Text>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfCol]}>
              <Text style={styles.label}>BOUGHT PRICE (₹) *</Text>
              <TextInput
                style={[styles.input, styles.priceInput]}
                placeholder="e.g. 550000"
                placeholderTextColor="#94A3B8"
                value={boughtPrice}
                onChangeText={setBoughtPrice}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfCol]}>
              <View style={styles.labelWithAction}>
                <Text style={styles.label}>PRICE CODE</Text>
                <TouchableOpacity onPress={handleGenerateCipher}>
                  <Text style={styles.actionLink}>⚡ Auto-Code</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={[styles.input, styles.codeHighlight]}
                placeholder="e.g. MV-6.85L"
                placeholderTextColor="#94A3B8"
                value={priceCode}
                onChangeText={setPriceCode}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>SELLING QUOTE (₹)</Text>
            <TextInput
              style={[styles.input, styles.priceInput]}
              placeholder="e.g. 685000"
              placeholderTextColor="#94A3B8"
              value={sellingPrice}
              onChangeText={setSellingPrice}
              keyboardType="numeric"
            />
          </View>

          {/* Commission Amount & Agent Name */}
          <View style={styles.commissionBox}>
            <Text style={styles.commissionBoxTitle}>AGENT COMMISSION (OPTIONAL - LESS FROM MARGIN)</Text>
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfCol]}>
                <Text style={styles.label}>COMMISSION (₹)</Text>
                <TextInput
                  style={[styles.input, styles.commissionInput]}
                  placeholder="e.g. 2000"
                  placeholderTextColor="#94A3B8"
                  value={commissionAmount}
                  onChangeText={setCommissionAmount}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, styles.halfCol]}>
                <Text style={styles.label}>AGENT NAME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Anbu"
                  placeholderTextColor="#94A3B8"
                  value={commissionAgentName}
                  onChangeText={setCommissionAgentName}
                />
              </View>
            </View>

            {netMargin !== null && (
              <View style={styles.marginPreviewRow}>
                <Text style={styles.marginPreviewLabel}>Estimated Net Showroom Profit:</Text>
                <Text style={[styles.marginPreviewVal, netMargin < 0 && styles.marginNegative]}>
                  ₹ {netMargin.toLocaleString('en-IN')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* SECTION 4: DOCUMENTATION & VEHICLE CONDITION CHECKLIST */}
        <View style={styles.formCard}>
          <Text style={styles.cardHeader}>4. DOCUMENTATION & VEHICLE CONDITION</Text>

          {/* Battery Switch */}
          <View style={styles.checkRow}>
            <View>
              <Text style={styles.checkTitle}>Battery Installed & Working</Text>
              <Text style={styles.checkSub}>Condition of battery in vehicle</Text>
            </View>
            <View style={styles.switchGroup}>
              <TouchableOpacity
                style={[styles.switchPill, hasBattery && styles.switchPillActive]}
                onPress={() => setHasBattery(true)}
              >
                <Text style={[styles.switchText, hasBattery && styles.switchTextActive]}>YES</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.switchPill, !hasBattery && styles.switchPillNo]}
                onPress={() => setHasBattery(false)}
              >
                <Text style={[styles.switchText, !hasBattery && styles.switchTextActive]}>NO</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Insurance Switch */}
          <View style={styles.checkRow}>
            <View>
              <Text style={styles.checkTitle}>Valid Insurance</Text>
              <Text style={styles.checkSub}>Third party or comprehensive coverage</Text>
            </View>
            <View style={styles.switchGroup}>
              <TouchableOpacity
                style={[styles.switchPill, hasInsurance && styles.switchPillActive]}
                onPress={() => setHasInsurance(true)}
              >
                <Text style={[styles.switchText, hasInsurance && styles.switchTextActive]}>YES</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.switchPill, !hasInsurance && styles.switchPillNo]}
                onPress={() => setHasInsurance(false)}
              >
                <Text style={[styles.switchText, !hasInsurance && styles.switchTextActive]}>NO</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* FC Switch */}
          <View style={styles.checkRow}>
            <View>
              <Text style={styles.checkTitle}>FC (Fitness Certificate)</Text>
              <Text style={styles.checkSub}>Valid RTO commercial fitness certificate</Text>
            </View>
            <View style={styles.switchGroup}>
              <TouchableOpacity
                style={[styles.switchPill, hasFc && styles.switchPillActive]}
                onPress={() => setHasFc(true)}
              >
                <Text style={[styles.switchText, hasFc && styles.switchTextActive]}>YES</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.switchPill, !hasFc && styles.switchPillNo]}
                onPress={() => setHasFc(false)}
              >
                <Text style={[styles.switchText, !hasFc && styles.switchTextActive]}>NO</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* RC Switch & Image Upload */}
          <View style={styles.checkRow}>
            <View>
              <Text style={styles.checkTitle}>RC (Registration Certificate)</Text>
              <Text style={styles.checkSub}>Original RC Book document</Text>
            </View>
            <View style={styles.switchGroup}>
              <TouchableOpacity
                style={[styles.switchPill, hasRc && styles.switchPillActive]}
                onPress={() => setHasRc(true)}
              >
                <Text style={[styles.switchText, hasRc && styles.switchTextActive]}>YES</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.switchPill, !hasRc && styles.switchPillNo]}
                onPress={() => {
                  setHasRc(false);
                  setRcImageBase64(null);
                }}
              >
                <Text style={[styles.switchText, !hasRc && styles.switchTextActive]}>NO</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* RC Photo Upload Button if RC = Yes */}
          {hasRc && (
            <View style={styles.rcUploadCard}>
              <Text style={styles.rcUploadTitle}>RC BOOK DOCUMENT PHOTO</Text>
              {rcImageBase64 ? (
                <View style={styles.rcPreviewRow}>
                  <Image source={{ uri: rcImageBase64 }} style={styles.rcThumb} resizeMode="cover" />
                  <View style={styles.rcThumbInfo}>
                    <Text style={styles.rcThumbStatus}>✓ RC Photo Attached</Text>
                    <TouchableOpacity onPress={handleUploadRcBook} style={styles.rcChangeBtn}>
                      <Text style={styles.rcChangeBtnText}>Change Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setRcImageBase64(null)} style={styles.rcDeleteBtn}>
                      <Text style={styles.rcDeleteBtnText}>Remove Photo</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity onPress={handleUploadRcBook} style={styles.rcUploadButton} activeOpacity={0.8}>
                  <Text style={styles.rcUploadBtnText}>📷 Upload RC Book Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* SECTION 5: STOCK STATUS & SHOWROOM NOTES */}
        <View style={styles.formCard}>
          <Text style={styles.cardHeader}>5. STOCK STATUS & SHOWROOM NOTES</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>STOCK STATUS</Text>
            <View style={styles.statusSelector}>
              {(['AVAILABLE', 'BOOKED', 'SOLD'] as VehicleStatus[]).map(st => (
                <TouchableOpacity
                  key={st}
                  style={[styles.statusOption, status === st && styles.statusOptionActive]}
                  onPress={() => setStatus(st)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.statusOptionText, status === st && styles.statusOptionTextActive]}>
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>SHOWROOM NOTES</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Single owner, new tyres, clean engine condition..."
              placeholderTextColor="#94A3B8"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Big Save Button */}
        <TouchableOpacity
          style={[styles.bigSaveBtn, loading && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <ActivityIndicator color="#FFFFFF" size="small" style={{ marginRight: 8 }} />
              <Text style={styles.bigSaveBtnText}>⚡ Optimizing & Saving Vehicle...</Text>
            </View>
          ) : (
            <Text style={styles.bigSaveBtnText}>
              {isEditing ? 'Save & Update Vehicle Stock' : 'Add Vehicle to Stock'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 2
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9'
  },
  backBtnText: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '800'
  },
  headerTitleWrap: {
    alignItems: 'center'
  },
  headerSub: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  headerTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '900'
  },
  saveBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8
  },
  saveBtnDisabled: {
    opacity: 0.6
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900'
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40
  },
  photoContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14
  },
  photoHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  photoSectionLabel: {
    color: '#0F172A',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5
  },
  photoCountBadge: {
    backgroundColor: '#EFF6FF',
    color: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 10.5,
    fontWeight: '800'
  },
  mainPreviewBox: {
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    marginBottom: 12,
    position: 'relative'
  },
  mainPreviewImage: {
    width: '100%',
    height: '100%'
  },
  imageProcessingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8
  },
  imageProcessingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  photoSlotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12
  },
  photoSlotCard: {
    flex: 1,
    height: 80,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    backgroundColor: '#F8FAFC'
  },
  photoSlotCardSelected: {
    borderColor: '#2563EB',
    borderWidth: 2
  },
  slotImageTouchable: {
    width: '100%',
    height: '100%',
    position: 'relative'
  },
  slotThumbnail: {
    width: '100%',
    height: '100%'
  },
  slotBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4
  },
  slotBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800'
  },
  slotRemoveBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#DC2626',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center'
  },
  slotRemoveBtnText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900'
  },
  slotEmptyTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9'
  },
  slotPlusIcon: {
    fontSize: 20,
    color: '#2563EB',
    fontWeight: '900',
    lineHeight: 22
  },
  slotEmptyText: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '800',
    marginTop: 2
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 10
  },
  actionBtnCamera: {
    flex: 1,
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },
  actionBtnCameraText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900'
  },
  actionBtnGallery: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },
  actionBtnGalleryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900'
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  cardHeader: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 12
  },
  sectionBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10
  },
  sectionBadgeText: {
    color: '#D97706',
    fontSize: 9.5,
    fontWeight: '800'
  },
  inputGroup: {
    marginBottom: 12
  },
  label: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 5
  },
  labelWithAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5
  },
  actionLink: {
    color: '#2563EB',
    fontSize: 10.5,
    fontWeight: '800'
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700'
  },
  priceInput: {
    color: '#0F172A',
    fontWeight: '800'
  },
  codeHighlight: {
    borderColor: '#6EE7B7',
    backgroundColor: '#ECFDF5',
    color: '#047857',
    fontWeight: '800'
  },
  monoInput: {
    letterSpacing: 0.5
  },
  row: {
    flexDirection: 'row',
    gap: 10
  },
  halfCol: {
    flex: 1
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  typeOption: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  typeOptionActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  typeOptionText: {
    color: '#475569',
    fontSize: 10.5,
    fontWeight: '700'
  },
  typeOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  commissionBox: {
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginTop: 6
  },
  commissionBoxTitle: {
    color: '#B45309',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  commissionInput: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FCD34D'
  },
  marginPreviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#FDE68A',
    marginTop: 4
  },
  marginPreviewLabel: {
    color: '#78350F',
    fontSize: 11,
    fontWeight: '700'
  },
  marginPreviewVal: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '900'
  },
  marginNegative: {
    color: '#DC2626'
  },
  checkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  checkTitle: {
    color: '#0F172A',
    fontSize: 12.5,
    fontWeight: '800'
  },
  checkSub: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2
  },
  switchGroup: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  switchPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6
  },
  switchPillActive: {
    backgroundColor: '#10B981'
  },
  switchPillNo: {
    backgroundColor: '#EF4444'
  },
  switchText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800'
  },
  switchTextActive: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  rcUploadCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  rcUploadTitle: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  rcPreviewRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center'
  },
  rcThumb: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#E2E8F0'
  },
  rcThumbInfo: {
    flex: 1,
    gap: 4
  },
  rcThumbStatus: {
    color: '#059669',
    fontSize: 11.5,
    fontWeight: '800'
  },
  rcChangeBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start'
  },
  rcChangeBtnText: {
    color: '#2563EB',
    fontSize: 10.5,
    fontWeight: '800'
  },
  rcDeleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start'
  },
  rcDeleteBtnText: {
    color: '#DC2626',
    fontSize: 10.5,
    fontWeight: '700'
  },
  rcUploadButton: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },
  rcUploadBtnText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '800'
  },
  statusSelector: {
    flexDirection: 'row',
    gap: 8
  },
  statusOption: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1'
  },
  statusOptionActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB'
  },
  statusOptionText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800'
  },
  statusOptionTextActive: {
    color: '#2563EB',
    fontWeight: '900'
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top'
  },
  bigSaveBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
    marginTop: 6
  },
  bigSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3
  }
});
