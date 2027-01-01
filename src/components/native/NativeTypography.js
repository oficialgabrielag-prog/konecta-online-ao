import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';
import { fonts, theme } from '../../theme/theme';
import { getNativeLanguage, translateNativeText } from '../../i18n/nativeI18n';

function useNativeLanguage() {
  const [language, setLanguage] = useState(getNativeLanguage());
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('konecta:language-change', next => setLanguage(next || 'pt'));
    return () => subscription.remove();
  }, []);
  return language;
}

function translateChildren(children, language) {
  if (typeof children === 'string') return translateNativeText(children, language);
  if (Array.isArray(children)) return children.map((child, index) => React.isValidElement(child)
    ? React.cloneElement(child, { key: child.key || index, children: translateChildren(child.props.children, language) })
    : translateChildren(child, language));
  if (React.isValidElement(children)) return React.cloneElement(children, {
    children: translateChildren(children.props.children, language),
  });
  return children;
}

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

export function Text({ style, children, ...props }) {
  const language = useNativeLanguage();
  return <NativeText {...props} style={[{ fontFamily: fontFamilyFor(style), color: theme.colors.text }, style]}>
    {translateChildren(children, language)}
  </NativeText>;
}

export function TextInput({ style, placeholder, accessibilityLabel, ...props }) {
  const language = useNativeLanguage();
  return <NativeTextInput
    {...props}
    placeholder={translateNativeText(placeholder, language)}
    accessibilityLabel={translateNativeText(accessibilityLabel, language)}
    style={[{ fontFamily: fonts.regular, color: theme.colors.text }, style]}
  />;
}
