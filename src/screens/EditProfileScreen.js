import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons'; 
import { useSettings } from '../context/SettingsContext'; 
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'];
const languages = ['English', 'Español', 'Français', 'Deutsch', 'Italiano', 'Português', '日本語', '中文'];

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const {
    profile,
    updateProfile,
    defaultCurrency,
    updateDefaultCurrency,
    language,
    updateLanguage
  } = useSettings(); 

  const [firstName, setFirstName] = useState(profile.name);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [selectedCurrency, setSelectedCurrency] = useState(defaultCurrency);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [avatarUri, setAvatarUri] = useState(profile.avatarUri || null); 
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  console.log('avatarUri', avatarUri)

  useEffect(() => {
    setAvatarUri(profile.avatarUri);
  }, [profile.avatarUri]);

  const handleSave = () => {
    updateProfile({ name: firstName, lastName, email, phone, avatarUri });
    updateDefaultCurrency(selectedCurrency);
    updateLanguage(selectedLanguage);

    setShowSaveSuccess(true);
    setHasChanges(false);
    setTimeout(() => {
      setShowSaveSuccess(false);
      navigation.goBack(); 
    }, 1500);
  };

  const handleChange = () => {
    setHasChanges(true);
  };

  const handleAvatarChange = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Разрешение', 'Нужно разрешение на доступ к галерее');
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
    base64: true, // Здесь мы получаем изображение в формате base64
  });

  if (!result.canceled && result.assets?.[0]?.uri) {
    setAvatarUri(result.assets[0].uri); // Сохраняем URI изображения
    handleChange();
  }
};

const renderAvatar = () => {
  if (avatarUri) {
    return <Image source={{ uri: avatarUri }} style={styles.photoContent} />; // Отображаем выбранное изображение
  }

  // Если аватар не выбран, показываем заглушку с инициалами
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>
        {profile.name?.split(' ')[0]?.charAt(0) || 'A'}
      </Text>
    </View>
  );
};


  return (
    <SafeAreaView style={{flex: 1}}>
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.arrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Edit Profile</Text>
          {hasChanges && <Text style={styles.unsavedChanges}>Unsaved changes</Text>}
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!hasChanges}
          style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled]}
        >
          <Icon name="save" size={20} color="white" />
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Photo */}
      <View style={styles.photoContainer}>
        <Text style={styles.label}>Profile Photo</Text>
        <TouchableOpacity style={styles.photo} onPress={handleAvatarChange}>
          <View style={styles.photoContent}>
            {renderAvatar()}
          </View>
          <Icon name="camera-alt" size={20} color="white" style={styles.cameraIcon} />
        </TouchableOpacity>
        <Text style={styles.text}>Tap to change photo</Text>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>First Name</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={(text) => {
              setFirstName(text);
              handleChange();
            }}
            placeholder="John"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={(text) => {
              setLastName(text);
              handleChange();
            }}
            placeholder="Doe"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              handleChange();
            }}
            placeholder="john.doe@example.com"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Phone</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              handleChange();
            }}
            placeholder="+1 (555) 123-4567"
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        {/* Currency */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Default Currency</Text>
          <View style={styles.currencyContainer}>
            {currencies.map((currency) => (
              <TouchableOpacity
                key={currency}
                onPress={() => {
                  setSelectedCurrency(currency);
                  handleChange();
                }}
                style={[styles.currencyButton, selectedCurrency === currency && styles.selectedButton]}
              >
                <Text style={styles.currencyText}>{currency}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Language */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Language</Text>
          <View style={styles.languageContainer}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language}
                onPress={() => {
                  setSelectedLanguage(language);
                  handleChange();
                }}
                style={[styles.languageButton, selectedLanguage === language && styles.selectedButton]}
              >
                <Text style={styles.languageText}>{language}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Save Success Modal */}
      {showSaveSuccess && (
        <View style={styles.overlay}>
          <View style={styles.successModal}>
            <Icon name="check-circle" size={40} color="green" style={styles.checkIcon} />
            <Text style={styles.successText}>Profile Updated!</Text>
            <Text style={styles.successDescription}>Your changes have been saved successfully.</Text>
          </View>
        </View>
      )}
    </ScrollView>
    </SafeAreaView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    // paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 10,
  },
  arrow: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  unsavedChanges: {
    fontSize: 12,
    color: '#FF5722',
  },
  saveButton: {
    backgroundColor: '#1D75FF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  saveText: {
    color: 'white',
    marginLeft: 8,
  },
  photoContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  label: {
    fontSize: 14,
    color: '#333',
  },
  photo: {
    marginTop: 10,
    position: 'relative',
    alignItems: 'center',
  },
  photoContent: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#BDBDBD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#1D75FF',
    borderRadius: 20,
    padding: 5,
  },
  text: {
    fontSize: 12,
    color: '#888',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  input: {
    height: 40,
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
    paddingLeft: 10,
  },
  currencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  currencyButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    margin: 5,
  },
  selectedButton: {
    backgroundColor: '#1D75FF',
    borderColor: '#1D75FF',
  },
  currencyText: {
    color: '#333',
  },
  languageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  languageButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    margin: 5,
  },
  languageText: {
    color: '#333',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
  },
  checkIcon: {
    marginBottom: 20,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  successDescription: {
    fontSize: 14,
    color: '#888',
  },
});
