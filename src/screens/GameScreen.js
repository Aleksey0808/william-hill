import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Easing, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GameScreen = () => {
  const [names, setNames] = useState([]);
  const [newName, setNewName] = useState('');
  const [result, setResult] = useState('');
  const [spinning, setSpinning] = useState(false);

  const rotation = useRef(new Animated.Value(0)).current;

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', '#D4A5A5', '#9B59B6', '#3498DB'];

  const addName = () => {
    if (newName.trim()) {
      setNames([...names, newName.trim()]);
      setNewName('');
    }
  };

  const spinWheel = () => {
    if (names.length < 2 || spinning) return;
    setSpinning(true);
    setResult('');

    const random = Math.floor(Math.random() * names.length);
    const winner = names[random];

    const spins = 8 + Math.random() * 4;
    const segment = 360 / names.length;
    const finalAngle = spins * 360 + (segment * (names.length - random - 0.5));

    Animated.timing(rotation, {
      toValue: finalAngle,
      duration: 5000,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start(() => {
      setResult(winner);
      setSpinning(false);
      rotation.setValue(finalAngle % 360);
    });
  };

  const removeName = (index) => {
    setNames(names.filter((_, i) => i !== index));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Who pays?</Text>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Friend's name"
            value={newName}
            onChangeText={setNewName}
            placeholderTextColor="#666"
          />
          <TouchableOpacity style={styles.addBtn} onPress={addName}>
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.names}>
          {names.map((n, i) => (
            <TouchableOpacity key={i} onPress={() => removeName(i)}>
              <Text style={styles.name}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.wheelContainer}>
          <View style={styles.credit}>
            <Image style={{height: 30, width: 30}} source={require('../../assets/credit.png')} />
          </View>
          <Animated.View
            style={[
              styles.wheel,
              {
                transform: [{ rotate: rotation.interpolate({
                  inputRange: [0, 360],
                  outputRange: ['0deg', '360deg'],
                }) }],
              },
            ]}
          >
            {names.length >= 2 ? (
              names.map((n, i) => {
                const angle = (360 / names.length) * i;
                return (
                  <Text
                    key={i}
                    style={[
                      styles.wheelText,
                      { color: colors[i % colors.length] },
                      { transform: [{ rotate: `${angle}deg` }] },
                    ]}
                  >
                    {n}
                  </Text>
                );
              })
            ) : (
              <Text style={styles.wheelEmpty}>Add at least 2 names</Text>
            )}
          </Animated.View>

        </View>

        <TouchableOpacity
          style={[styles.spinBtn, (spinning || names.length < 2) && { opacity: 0.5 }]}
          onPress={spinWheel}
          disabled={spinning || names.length < 2}
        >
          <Text style={styles.spinText}>
            {spinning ? 'It`s spinning...' : 'Spin the wheel'}
          </Text>
        </TouchableOpacity>

        {result ? <Text style={styles.result}>Pays: {result}!</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa',
  },
  scrollContent: { 
    paddingHorizontal: 20, 
    paddingBottom: 100, 
    alignItems: 'center' 
  },
  title: { 
    fontSize: 32, 
    color: '#333', 
    marginVertical: 20, 
    fontWeight: 'bold' 
  },
  inputRow: { 
    flexDirection: 'row', 
    marginBottom: 20, 
    width: '100%' 
  },
  input: { 
    flex: 1, 
    backgroundColor: '#fff', 
    color: '#333', 
    padding: 12, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#ddd' 
  },
  addBtn: { 
    backgroundColor: '#2B7FFF', 
    padding: 14, 
    borderRadius: 12, 
    marginLeft: 10 
  },
  btnText: { 
    fontSize: 24, 
    color: '#fff', 
    fontWeight: 'bold' 
  },
  names: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 10, 
    marginBottom: 0, 
    justifyContent: 'center' 
  },
  name: { 
    color: '#333', 
    backgroundColor: '#e0e0e0', 
    padding: 8, 
    borderRadius: 8,
    fontSize: 14
  },
  wheelContainer: { 
    alignItems: 'center', 
    marginVertical: 30, 
    position: 'relative' 
  },
  wheel: { 
    width: 280, 
    height: 280, 
    borderRadius: 140, 
    backgroundColor: '#fff', 
    borderWidth: 8, 
    borderColor: '#ddd', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  wheelText: { 
    position: 'absolute', 
    fontSize: 38, 
    fontWeight: 700, 
    textAlign: 'center' 
  },
  wheelEmpty: { 
    color: '#888', 
    fontSize: 18 
  },
  credit: { 
    marginBottom: 20
  },
  spinBtn: { 
    backgroundColor: '#00C950', 
    paddingVertical: 16, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginTop: 20, 
    width: '80%' 
  },
  spinText: { 
    color: '#fff', 
    fontSize: 20, 
    fontWeight: 'bold' 
  },
  result: { 
    fontSize: 28, 
    color: '#4CAF50', 
    marginTop: 30, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
});

export default GameScreen;