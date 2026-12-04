import { useColorScheme } from 'react-native';

const lightColors = {
  background: '#fff8e7',
  card: '#ffffff',
  primary: '#f5a623',
  text: '#333333',
  textLight: '#777777',
  border: '#eadfc0',
  danger: '#e5484d',
  input: '#ffffff',
};

const darkColors = {
  background: '#121212',
  card: '#1e1e1e',
  primary: '#f5a623',
  text: '#f2f2f2',
  textLight: '#a0a0a0',
  border: '#333333',
  danger: '#ff6b6b',
  input: '#1e1e1e',
};

export const NOTE_COLORS = ['#f5a623', '#4f9cf9', '#4cc38a', '#e5484d', '#9b6bf2', '#8d8d8d'];

export function useTheme() {
  const scheme = useColorScheme(); // 'light' or 'dark'
  return scheme === 'dark' ? darkColors : lightColors;
}