import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';

type Props = TextInputProps & {
  label: string;
  unit?: string;
  required?: boolean;
};

export function NumericField({ label, unit, required, ...props }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.required}>obrigatório</Text>}
      </View>
      <View style={[styles.container, focused && styles.focused]}>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholderTextColor="#BDBDBD"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {unit && <Text style={styles.unit}>{unit}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#424242',
  },
  required: {
    fontSize: 11,
    color: '#9E9E9E',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    height: 50,
  },
  focused: {
    borderColor: '#00695C',
    backgroundColor: '#E0F2F1',
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  unit: {
    fontSize: 13,
    color: '#9E9E9E',
    fontWeight: '500',
    marginLeft: 4,
  },
});
