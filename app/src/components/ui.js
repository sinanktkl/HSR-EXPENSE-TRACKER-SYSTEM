import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../theme/ThemeContext.js';

// Card surface
export function Card({ children, style }) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.card,
          borderRadius: 18,
          padding: 16,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// Primary / secondary / danger button
export function AppButton({ title, onPress, variant = 'primary', loading, disabled, style, icon }) {
  const { theme } = useTheme();
  const c = theme.colors;
  const bg =
    variant === 'primary' ? c.primary : variant === 'danger' ? c.expense : c.surface2;
  const fg =
    variant === 'primary' ? c.primaryText : variant === 'danger' ? '#fff' : c.text;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bg,
          paddingVertical: 14,
          paddingHorizontal: 18,
          borderRadius: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon}
          <Text style={{ color: fg, fontSize: 15, fontWeight: '700' }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// Labeled text input
export function AppInput({ label, style, ...props }) {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? (
        <Text style={{ color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 6 }}>
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={c.textMuted}
        style={[
          {
            backgroundColor: c.surface2,
            borderWidth: 1,
            borderColor: c.border,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 12,
            color: c.text,
            fontSize: 15,
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
}

export function Loading() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.bg }}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  );
}

export function EmptyState({ title, subtitle }) {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48 }}>
      <Text style={{ color: c.text, fontSize: 16, fontWeight: '700' }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 6, textAlign: 'center' }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

// Small colored chip
export function Pill({ label, color, bg }) {
  const { theme } = useTheme();
  return (
    <View style={{ backgroundColor: bg || theme.colors.surface2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
      <Text style={{ color: color || theme.colors.textMuted, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
