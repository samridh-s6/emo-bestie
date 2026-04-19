import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { MainTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

type HomeScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'HomeTab'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [userName, setUserName] = useState<string>('Bestie');

  // Load User Data
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const user = JSON.parse(userDataString);
          if (user.fullName) {
            setUserName(user.fullName.split(' ')[0]); // Get first name
          }
        }
      } catch (e) {
        console.error('Error loading user data', e);
      }
    };
    loadUser();
  }, []);

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  // Mood Animation
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const moods = ['😄', '😊', '😐', '😔', '😰'];

  const handleMoodSelect = (index: number) => {
    setSelectedMood(index);
  };

  // Tips array
  const tips = [
    "Low HRV detected yesterday — try 5 minutes of box breathing tonight.",
    "A quick 10-minute walk outside can drastically improve your afternoon focus.",
    "Hydration check! Make sure you've had at least a few glasses of water today.",
  ];
  const activeTip = tips[0]; // Rotate this ideally in the future

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      
      {/* Section 1: Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey, {userName} 👋</Text>
          <Text style={styles.dateSubtext}>{getFormattedDate()}</Text>
        </View>
        <TouchableOpacity style={styles.avatarContainer} onPress={() => navigation.navigate('ProfileTab')}>
          <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      {/* Section 2: Wellness Ring Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's Wellness Score</Text>
        <View style={styles.ringContainer}>
          {/* Simulated Progress Ring */}
          <View style={styles.progressRing}>
            <View style={styles.innerRing}>
              <Text style={styles.scoreText}>72</Text>
              <Text style={styles.scoreSubtext}>/ 100</Text>
            </View>
          </View>
        </View>

        {/* Metrics */}
        <View style={styles.metricsWrapper}>
          <View style={styles.metricPill}>
            <Text style={styles.metricText}>💓 72 BPM</Text>
          </View>
          <View style={styles.metricPill}>
            <Text style={styles.metricText}>😴 7h Sleep</Text>
          </View>
          <View style={styles.metricPill}>
            <Text style={styles.metricText}>🚶 4,231</Text>
          </View>
        </View>
      </View>

      {/* Section 3: Mood Check Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>How are you feeling?</Text>
        <View style={styles.moodRow}>
          {moods.map((emoji, index) => {
            const isSelected = selectedMood === index;
            return (
              <TouchableOpacity
                key={index}
                activeOpacity={0.7}
                onPress={() => handleMoodSelect(index)}
                style={[
                  styles.moodButton,
                  isSelected && styles.moodButtonActive,
                ]}
              >
                <Text style={[styles.moodEmoji, isSelected && styles.moodEmojiActive]}>{emoji}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={styles.logMoodButton}>
          <Text style={styles.logMoodButtonText}>Log Mood</Text>
        </TouchableOpacity>
      </View>

      {/* Section 4: Quick Actions Grid */}
      <View style={styles.gridContainer}>
        <TouchableOpacity 
          style={[styles.gridCard, { backgroundColor: colors.accent }]} 
          onPress={() => navigation.navigate('ChatTab')}
        >
          <Text style={styles.gridTitle}>Talk to Bestie 💬</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.gridCard, { backgroundColor: colors.secondaryAccent }]} 
          onPress={() => navigation.navigate('HealthTab')}
        >
          <Text style={styles.gridTitle}>Health Check ❤️</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.gridCardDark} 
          onPress={() => Alert.alert('Coming Soon', 'Trends feature is under development!')}
        >
          <Text style={styles.gridTitle}>My Trends 📈</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.gridCardDark} 
          onPress={() => Alert.alert('Coming Soon', 'Guardian feature is under development!')}
        >
          <Text style={styles.gridTitle}>Guardian 🛡️</Text>
        </TouchableOpacity>
      </View>

      {/* Section 5: Recent Tip Card */}
      <View style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={24} color={colors.accent} />
          <Text style={styles.tipTitle}>Wellness Tip</Text>
        </View>
        <Text style={styles.tipBody}>{activeTip}</Text>
        <TouchableOpacity>
          <Text style={styles.tipLink}>Learn More</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} /> 
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    ...typography.heading,
    fontSize: 28,
  },
  dateSubtext: {
    color: colors.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardTitle: {
    ...typography.heading,
    fontSize: 18,
    marginBottom: 20,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  progressRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 12,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    // We can add logic for partial rings in the future. Today it's 100% border.
  },
  innerRing: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: colors.primaryBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
  },
  scoreSubtext: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: -5,
  },
  metricsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 15,
  },
  metricText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '500',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  moodButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  moodButtonActive: {
    backgroundColor: colors.accent,
    transform: [{ scale: 1.1 }],
  },
  moodEmoji: {
    fontSize: 26,
  },
  moodEmojiActive: {
    fontSize: 28,
  },
  logMoodButton: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  logMoodButtonText: {
    color: colors.accent,
    fontWeight: 'bold',
    fontSize: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  gridCard: {
    width: '48%',
    height: 100,
    borderRadius: 15,
    padding: 15,
    justifyContent: 'flex-end',
    marginBottom: 15,
  },
  gridCardDark: {
    width: '48%',
    height: 100,
    borderRadius: 15,
    padding: 15,
    justifyContent: 'flex-end',
    marginBottom: 15,
    backgroundColor: colors.cardBackground,
  },
  gridTitle: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  tipCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 15,
    padding: 20,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipTitle: {
    ...typography.heading,
    fontSize: 18,
    marginLeft: 8,
  },
  tipBody: {
    ...typography.body,
    marginBottom: 15,
    lineHeight: 22,
  },
  tipLink: {
    color: colors.accent,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
