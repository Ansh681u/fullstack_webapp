import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Image
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { submitRequest } from '../services/api';

export default function RequestForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true
    });

    if (!result.canceled) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setImage(base64Image);
    }
  };

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return false;
    }
    if (!phone.trim()) {
      Alert.alert('Validation Error', 'Please enter your phone number');
      return false;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      Alert.alert('Validation Error', 'Phone number must be 10 digits');
      return false;
    }
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter the request title');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const requestData = {
        name: name.trim(),
        phone,
        title: title.trim(),
        image: image || null,
        timestamp: new Date().toISOString()
      };

      const response = await submitRequest(requestData);

      if (response.success) {
        setSuccessMessage('✓ Request submitted successfully! We will deliver in 2 hours.');
        // Clear form
        setName('');
        setPhone('');
        setTitle('');
        setImage(null);

        // Auto-hide success message after 3 seconds
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      Alert.alert(
        'Submission Error',
        error.error || error.message || 'Failed to submit request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Request Anything,{'\n'}We Deliver in 2 Hours</Text>
      <Text style={styles.subtitle}>Submit your request below</Text>

      {successMessage ? (
        <View style={styles.successMessage}>
          <Text style={styles.successText}>{successMessage}</Text>
        </View>
      ) : null}

      <View style={styles.formContainer}>
        <Text style={styles.label}>User Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
          editable={!loading}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="numeric"
          maxLength={10}
          editable={!loading}
        />

        <Text style={styles.label}>Request Title</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          placeholder="e.g., RS Agrawal Maths Book"
          value={title}
          onChangeText={setTitle}
          multiline={true}
          numberOfLines={3}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.imageButton, loading && styles.disabled]}
          onPress={pickImage}
          disabled={loading}
        >
          <Text style={styles.imageButtonText}>
            {image ? '✓ Image Selected' : '+ Select Image'}
          </Text>
        </TouchableOpacity>

        {image && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: image }} style={styles.previewImage} />
            <TouchableOpacity
              onPress={() => setImage(null)}
              disabled={loading}
            >
              <Text style={styles.removeImageText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.disabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Request</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  contentContainer: {
    padding: 20
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    marginTop: 20
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20
  },
  successMessage: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20
  },
  successText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
    marginBottom: 4
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top'
  },
  imageButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 12,
    alignItems: 'center'
  },
  imageButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  imagePreview: {
    alignItems: 'center',
    marginBottom: 16
  },
  previewImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 8
  },
  removeImageText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '600'
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  disabled: {
    opacity: 0.6
  }
});
