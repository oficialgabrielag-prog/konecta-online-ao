import React from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';
import { fonts, theme } from '../../theme/theme';

export function fontFamilyFor(style) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return flat.fontFamily;
  const weight = String(flat.fontWeight || '400');
  if (weight === 'bold' || Number(weight) >= 800) return fonts.extrabold;
  if (Number(weight) >= 700) return fonts.bold;
  if (Number(weight) >= 600) return fonts.semibold;
  if (Number(weight) >= 500) return fonts.medium;
  return fonts.regular;
}
export function Text({ style, ...props }) {
  return <NativeText {...props} style={[{ fontFamily: fontFamilyFor(style), color: theme.colors.text }, style]} />;
}
export function TextInput({ style, ...props }) {
  return <NativeTextInput {...props} style={[{ fontFamily: fonts.regular, color: theme.colors.text }, style]} />;
}
