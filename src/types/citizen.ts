export type FieldValue = string | number | boolean | string[] | null

export type FieldValues = Record<string, FieldValue>

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'select'
  | 'multiselect'
  | 'autocomplete'
  | 'tags'
  | 'radio'
  | 'switch'
  | 'checkbox'
  | 'phone'
  | 'email'
  | 'snils'
  | 'rating'
  | 'slider'

export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  options?: string[]
  required?: boolean
  size?: number
  min?: number
  max?: number
  unit?: string
  helperText?: string
  visibleIf?: string
}

export interface SectionConfig {
  id: string
  title: string
  description: string
  fields: FieldConfig[]
}

export interface RelatedTableConfig {
  id: string
  title: string
  columns: FieldConfig[]
  maxRows: number
}

export interface CitizenShort {
  id: number
  lastName: string
  firstName: string
  middleName: string
  gender: string
  birthDate: string
  snils: string
  phone: string
  district: string
  address: string
  socialCategory: string
  status: string
  hasBenefits: boolean
  familySize: number
  registeredAt: string
  appealsCount: number
  openAppeals: number
  lastAppealTopic: string | null
  lastAppealStatus: string | null
  lastAppealDate: string | null
}

export type RelatedRow = FieldValues & { id: string }

export interface CitizenDetails {
  id: number
  fields: FieldValues
  related: Record<string, RelatedRow[]>
}

export interface CitizenFilters {
  search: string
  districts: string[]
  categories: string[]
  gender: string
  status: string
  ageFrom: number
  ageTo: number
  onlyWithBenefits: boolean
  onlyWithOpenAppeals: boolean
  registeredFrom: string | null
  registeredTo: string | null
}

export type SortField = 'lastName' | 'birthDate' | 'registeredAt' | 'appealsCount'

export interface CitizenSort {
  field: SortField
  direction: 'asc' | 'desc'
}

export interface CitizensPage {
  items: CitizenShort[]
  total: number
  totalAll: number
}

export interface ChartItem {
  label: string
  value: number
}

export interface DashboardStats {
  total: number
  active: number
  newThisMonth: number
  newLastMonth: number
  withBenefits: number
  openAppeals: number
  totalAppeals: number
  averageAge: number
  averageFamilySize: number
  registrationsByMonth: ChartItem[]
  appealsByMonth: ChartItem[]
  ageGroups: { label: string; male: number; female: number }[]
  categories: ChartItem[]
  districts: ChartItem[]
  appealStatuses: ChartItem[]
  appealTopics: ChartItem[]
  recentAppeals: CitizenShort[]
}
