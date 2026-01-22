
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Image,
} from 'react-native';
import * as Updates from "expo-updates";
import colors from '../helpers/colors';
import * as Progress from 'react-native-progress';
import LinearGradient from 'react-native-linear-gradient';

const PreviewScreen = ({ navigation }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 1) {
          clearInterval(interval); 
          return 1;
        }
        return prev + 0.1; 
      });
    }, 550);

    return () => clearInterval(interval); 
  }, []);
  
  async function updatetext() {
    const res = await Updates.checkForUpdateAsync();
    if (res.isAvailable) {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    }
  }

  useEffect(() => {
    updatetext();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate('Welcome');
    }, 6000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <LinearGradient
      colors={['#00BBA7', '#155DFC']}
      style={styles.backgroundImg}
    >
      <View></View>
      <Image source={require('../../assets/logoPreview.png')} />
      <View style={styles.progressContainer}>
        <Progress.Bar
          progress={progress} 
          width={120} 
          height={4}
          color="#658dd8ff" 
          unfilledColor="#ffffffff" 
          borderWidth={0} 
          borderRadius={10} 
          animated={true} 
          
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  backgroundImg: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    // marginTop: 'auto',
    marginBottom: 120,
  },
});

export default PreviewScreen;
