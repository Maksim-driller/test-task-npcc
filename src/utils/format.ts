import dayjs from 'dayjs'
import type { FieldConfig, FieldValue } from '../types/citizen'

const TODAY = dayjs().format('YYYY-MM-DD')

export function getAge(birthDate: string): number {
  const years = Number(TODAY.slice(0, 4)) - Number(birthDate.slice(0, 4))
  return TODAY.slice(5) < birthDate.slice(5) ? years - 1 : years
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  return dayjs(value).format('DD.MM.YYYY')
}

export function formatNumber(value: number): string {
  return value.toLocaleString('ru-RU')
}

export function pluralize(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

export function formatAge(birthDate: string): string {
  const age = getAge(birthDate)
  return `${age} ${pluralize(age, 'год', 'года', 'лет')}`
}

export function getFullName(person: { lastName: string; firstName: string; middleName: string }): string {
  return `${person.lastName} ${person.firstName} ${person.middleName}`.trim()
}

export function getInitials(person: { lastName: string; firstName: string }): string {
  return `${person.lastName[0] ?? ''}${person.firstName[0] ?? ''}`
}

export function isEmptyValue(value: FieldValue | undefined): boolean {
  return value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)
}

export function formatFieldValue(field: FieldConfig, value: FieldValue | undefined): string {
  if (field.type === 'switch' || field.type === 'checkbox') {
    return value ? 'Да' : 'Нет'
  }
  if (isEmptyValue(value)) return '—'
  if (Array.isArray(value)) return value.join(', ')
  if (field.type === 'date') return formatDate(String(value))
  if (field.type === 'rating') return `${value} из ${field.max ?? 5}`
  if (typeof value === 'number') {
    return field.unit ? `${formatNumber(value)} ${field.unit}` : String(value)
  }
  return String(value)
}

export function formatSnils(input: string): string {
  const d = input.replace(/\D/g, '').slice(0, 11)
  let result = d.slice(0, 3)
  if (d.length > 3) result += '-' + d.slice(3, 6)
  if (d.length > 6) result += '-' + d.slice(6, 9)
  if (d.length > 9) result += ' ' + d.slice(9)
  return result
}

export function formatPhone(input: string): string {
  let d = input.replace(/\D/g, '')
  if (d.startsWith('7') || d.startsWith('8')) d = d.slice(1)
  d = d.slice(0, 10)
  if (d.length === 0) return ''
  let result = '+7 (' + d.slice(0, 3)
  if (d.length > 3) result += ') ' + d.slice(3, 6)
  if (d.length > 6) result += '-' + d.slice(6, 8)
  if (d.length > 8) result += '-' + d.slice(8, 10)
  return result
}
