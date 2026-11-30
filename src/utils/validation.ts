import type { RegisterOptions } from 'react-hook-form'
import type { FieldConfig, FieldValue, FieldValues } from '../types/citizen'
import { isEmptyValue } from './format'

export function getFieldRules(field: FieldConfig): RegisterOptions<FieldValues, string> {
  return {
    validate: (value: FieldValue) => {
      if (field.required && (isEmptyValue(value) || value === false)) {
        return 'Обязательное поле'
      }
      if (isEmptyValue(value)) {
        return true
      }

      const text = String(value)
      switch (field.type) {
        case 'email':
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) || 'Неверный формат email'
        case 'phone':
          return /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(text) || 'Введите телефон полностью'
        case 'snils':
          return /^\d{3}-\d{3}-\d{3} \d{2}$/.test(text) || 'Формат: 000-000-000 00'
        case 'number':
          if (field.min !== undefined && Number(value) < field.min) return `Не меньше ${field.min}`
          if (field.max !== undefined && Number(value) > field.max) return `Не больше ${field.max}`
          return true
        default:
          break
      }

      if (field.name === 'inn' && !/^\d{12}$/.test(text)) {
        return 'ИНН должен содержать 12 цифр'
      }
      return true
    },
  }
}
