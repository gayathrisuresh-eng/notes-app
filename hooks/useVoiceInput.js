import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

export default function useVoiceInput({ onResult }) {
  const [listening, setListening] = useState(false);
  const callback = useRef(onResult);
  callback.current = onResult; // always use the latest function

  useSpeechRecognitionEvent('start', () => setListening(true));
  useSpeechRecognitionEvent('end', () => setListening(false));

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results?.[0]?.transcript;
    if (transcript) callback.current({ transcript, isFinal: event.isFinal });
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    if (event.error === 'aborted' || event.error === 'no-speech') return;
    if (event.error === 'not-allowed') {
      Alert.alert('Microphone is off', 'Allow microphone access to use voice notes.');
    } else if (event.error === 'language-not-supported') {
      Alert.alert('Language not supported', 'Try English, or install the language in your phone speech settings.');
    } else {
      Alert.alert('Voice input', event.message || 'Could not hear you. Please try again.');
    }
  });

  // Stop listening when the screen closes
  useEffect(() => {
    return () => {
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch (e) {}
    };
  }, []);

  const start = async (lang) => {
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
      Alert.alert('Voice input unavailable', 'Speech recognition is not available on this device.');
      return;
    }
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Microphone is off', 'Allow microphone access to use voice notes.');
      return;
    }
    ExpoSpeechRecognitionModule.start({
      lang,
      interimResults: true, // show words while you speak
      continuous: true,
    });
  };

  const stop = () => ExpoSpeechRecognitionModule.stop();

  return { listening, start, stop };
}