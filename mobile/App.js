import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import RequestForm from './screens/RequestForm';

export default function App() {
  useEffect(() => {
    console.log('Eduzap Mobile App Started');
  }, []);

  return (
    <View style={styles.container}>
      <RequestForm />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  }
});
