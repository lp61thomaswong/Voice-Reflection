import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
  AppState,
  AppStateStatus,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../models/types';
import { RecordButton } from '../components/RecordButton';
import * as audioRecorder from '../services/audioRecorder';
import { Colors, Typography, Spacing } from '../constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'VoiceRecording'>;

export function VoiceRecordingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { reflectionType } = route.params;

  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (appStateRef.current === 'active' && nextState !== 'active') {
        // App going to background — auto-stop recording
        if (audioRecorder.isRecording()) {
          try {
            const uri = await audioRecorder.stopRecording();
            stopTimer();
            setIsRecording(false);
            navigation.replace('Transcription', { audioUri: uri, reflectionType });
          } catch {
            await audioRecorder.cancelRecording();
          }
        }
      }
      appStateRef.current = nextState;
    });
    return () => subscription.remove();
  }, [reflectionType]);

  function startTimer() {
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
  }

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      stopTimer();
      audioRecorder.cancelRecording().catch(() => {});
    };
  }, []);

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  async function handleRecordToggle() {
    if (!isRecording) {
      try {
        await audioRecorder.startRecording();
        setIsRecording(true);
        setElapsed(0);
        startTimer();
      } catch (err) {
        Alert.alert(
          'Microphone Access Required',
          'Please enable microphone permissions in Settings to use voice recording.',
          [{ text: 'OK' }]
        );
      }
    } else {
      try {
        stopTimer();
        const uri = await audioRecorder.stopRecording();
        setIsRecording(false);
        navigation.replace('Transcription', { audioUri: uri, reflectionType });
      } catch (err) {
        setIsRecording(false);
        Alert.alert('Recording Error', 'Could not stop recording. Please try again.');
      }
    }
  }

  function handleCancel() {
    if (isRecording) {
      Alert.alert('Cancel Recording', 'Are you sure you want to discard this recording?', [
        { text: 'Keep Recording', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => {
            stopTimer();
            await audioRecorder.cancelRecording();
            setIsRecording(false);
            navigation.goBack();
          },
        },
      ]);
    } else {
      navigation.goBack();
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          {reflectionType === 'daily' ? '☀️ Daily' : '📅 Weekly'} Reflection
        </Text>
        <Text style={styles.instruction}>
          {isRecording
            ? 'Speak freely about your reflection. Tap the button to stop when done.'
            : 'Tap the button below to start recording your reflection.'}
        </Text>

        <View style={styles.timerContainer}>
          <Text style={[styles.timer, isRecording && styles.timerActive]}>
            {formatTime(elapsed)}
          </Text>
          {isRecording && <Text style={styles.recordingLabel}>Recording…</Text>}
        </View>

        <View style={styles.buttonContainer}>
          <RecordButton isRecording={isRecording} onPress={handleRecordToggle} size={90} />
          <Text style={styles.buttonLabel}>
            {isRecording ? 'Tap to stop' : 'Tap to start'}
          </Text>
        </View>

        <Text style={styles.cancelButton} onPress={handleCancel}>
          {isRecording ? 'Cancel' : 'Go Back'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  instruction: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.base * 1.6,
    paddingHorizontal: Spacing.md,
  },
  timerContainer: {
    alignItems: 'center',
  },
  timer: {
    fontSize: 52,
    fontWeight: Typography.bold,
    color: Colors.textTertiary,
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
  timerActive: {
    color: Colors.recordingRed,
  },
  recordingLabel: {
    marginTop: Spacing.xs,
    fontSize: Typography.sm,
    color: Colors.recordingRed,
    fontWeight: Typography.medium,
  },
  buttonContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  buttonLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  cancelButton: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    padding: Spacing.md,
  },
});
