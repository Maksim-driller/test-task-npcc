import dayjs from 'dayjs'
import type {
  ChartItem,
  CitizenDetails,
  CitizenFilters,
  CitizenShort,
  CitizenSort,
  CitizensPage,
  DashboardStats,
  FieldValues,
  RelatedRow,
} from '../types/citizen'
import { generateCitizens, TOTAL_CITIZENS } from '../data/generateCitizens'
import { generateDetails } from '../data/generateDetails'
import { RELATED_TABLES } from '../config/relatedTables'
import { OPEN_APPEAL_STATUSES } from '../config/options'
import { getAge } from '../utils/format'

let citizens: CitizenShort[] = []
let searchIndex: string[] = []
const detailsCache = new Map<number, CitizenDetails>()
const statsCache = new Map<string, DashboardStats>()
const collator = new Intl.Collator('ru')

const STORAGE_KEY = 'citizens-changes'

interface SavedChanges {
  shorts: Record<number, CitizenShort>
  details: Record<number, CitizenDetails>
}

let lastQueryKey = ''
let lastQueryResult: CitizenShort[] = []

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function buildSearchText(citizen: CitizenShort): string {
  const digits = `${citizen.snils.replace(/\D/g, '')} ${citizen.phone.replace(/\D/g, '')}`
  return `${citizen.lastName} ${citizen.firstName} ${citizen.middleName} ${digits}`.toLowerCase()
}

function loadChanges(): SavedChanges {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved) as SavedChanges
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  return { shorts: {}, details: {} }
}

function saveChanges(id: number) {
  const changes = loadChanges()
  changes.shorts[id] = citizens[id - 1]
  const details = detailsCache.get(id)
  if (details) {
    changes.details[id] = details
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(changes))
}

export function resetChanges() {
  localStorage.removeItem(STORAGE_KEY)
  window.location.reload()
}

function getAllCitizens(): CitizenShort[] {
  if (citizens.length === 0) {
    citizens = generateCitizens(TOTAL_CITIZENS)
    const changes = loadChanges()
    const savedShorts = Object.values(changes.shorts).sort((a, b) => a.id - b.id)
    for (const short of savedShorts) {
      citizens[short.id - 1] = short
    }
    for (const details of Object.values(changes.details)) {
      detailsCache.set(details.id, details)
    }
    searchIndex = citizens.map(buildSearchText)
  }
  return citizens
}

function clearCaches() {
  lastQueryKey = ''
  statsCache.clear()
}

function matchesSearch(index: number, words: string[]): boolean {
  const text = searchIndex[index]
  return words.every((word) => text.includes(word))
}

function getSearchWords(search: string): string[] {
  return search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (/\d/.test(word) ? word.replace(/\D/g, '') : word))
}

function filterCitizens(filters: CitizenFilters, sort: CitizenSort): CitizenShort[] {
  const queryKey = JSON.stringify({ filters, sort })
  if (queryKey === lastQueryKey) {
    return lastQueryResult
  }

  const all = getAllCitizens()
  const words = getSearchWords(filters.search)
  const maxBirthDate = dayjs().subtract(filters.ageFrom, 'year').format('YYYY-MM-DD')
  const minBirthDate = dayjs().subtract(filters.ageTo + 1, 'year').add(1, 'day').format('YYYY-MM-DD')

  const result: CitizenShort[] = []
  for (let i = 0; i < all.length; i++) {
    const c = all[i]
    if (filters.districts.length > 0 && !filters.districts.includes(c.district)) continue
    if (filters.categories.length > 0 && !filters.categories.includes(c.socialCategory)) continue
    if (filters.gender && c.gender !== filters.gender) continue
    if (filters.status && c.status !== filters.status) continue
    if (c.birthDate > maxBirthDate || c.birthDate < minBirthDate) continue
    if (filters.onlyWithBenefits && !c.hasBenefits) continue
    if (filters.onlyWithOpenAppeals && c.openAppeals === 0) continue
    if (filters.registeredFrom && c.registeredAt < filters.registeredFrom) continue
    if (filters.registeredTo && c.registeredAt > filters.registeredTo) continue
    if (words.length > 0 && !matchesSearch(i, words)) continue
    result.push(c)
  }

  const direction = sort.direction === 'asc' ? 1 : -1
  result.sort((a, b) => {
    switch (sort.field) {
      case 'lastName':
        return direction * collator.compare(`${a.lastName} ${a.firstName}`, `${b.lastName} ${b.firstName}`)
      case 'appealsCount':
        return direction * (a.appealsCount - b.appealsCount)
      default:
        return direction * a[sort.field].localeCompare(b[sort.field])
    }
  })

  lastQueryKey = queryKey
  lastQueryResult = result
  return result
}

export async function fetchCitizens(
  filters: CitizenFilters,
  sort: CitizenSort,
  offset: number,
  limit: number,
): Promise<CitizensPage> {
  await wait(150)
  const list = filterCitizens(filters, sort)
  return {
    items: list.slice(offset, offset + limit),
    total: list.length,
    totalAll: getAllCitizens().length,
  }
}

function getDetails(id: number): CitizenDetails {
  const short = getAllCitizens()[id - 1]
  if (!short) {
    throw new Error('Гражданин не найден')
  }
  let details = detailsCache.get(id)
  if (!details) {
    details = generateDetails(short)
    detailsCache.set(id, details)
  }
  return details
}

export async function fetchCitizen(id: number): Promise<{ short: CitizenShort; details: CitizenDetails }> {
  await wait(250)
  const details = getDetails(id)
  return { short: { ...getAllCitizens()[id - 1] }, details: structuredClone(details) }
}

function addHistory(details: CitizenDetails, section: string, action: string) {
  const row: RelatedRow = {
    id: `history-${details.id}-${Date.now()}`,
    date: dayjs().format('YYYY-MM-DD'),
    user: 'Оператор',
    section,
    action,
    comment: 'Изменено через карточку',
  }
  details.related.history = [row, ...(details.related.history ?? [])]
}

function syncShort(short: CitizenShort, fields: FieldValues) {
  const textKeys = ['lastName', 'firstName', 'middleName', 'gender', 'birthDate', 'snils', 'phone', 'district', 'socialCategory', 'status', 'registeredAt'] as const
  for (const key of textKeys) {
    if (typeof fields[key] === 'string') {
      short[key] = fields[key] as string
    }
  }
  if (typeof fields.hasBenefits === 'boolean') {
    short.hasBenefits = fields.hasBenefits
  }
  if (fields.regStreet || fields.regHouse || fields.regApartment) {
    short.address = `г. Пермь, ${fields.regStreet ?? ''}, д. ${fields.regHouse ?? ''}${fields.regApartment ? `, кв. ${fields.regApartment}` : ''}`
  }
}

export async function updateCitizenSection(id: number, sectionTitle: string, values: FieldValues): Promise<void> {
  await wait(400)
  const details = getDetails(id)
  const short = getAllCitizens()[id - 1]
  details.fields = { ...details.fields, ...values }
  syncShort(short, details.fields)
  searchIndex[id - 1] = buildSearchText(short)
  addHistory(details, sectionTitle, 'Изменение')
  saveChanges(id)
  clearCaches()
}

export async function updateRelatedTable(id: number, tableId: string, rows: RelatedRow[]): Promise<void> {
  await wait(300)
  const details = getDetails(id)
  details.related[tableId] = rows

  if (tableId === 'family') {
    getAllCitizens()[id - 1].familySize = rows.length + 1
  }
  if (tableId === 'appeals') {
    const short = getAllCitizens()[id - 1]
    const sorted = [...rows].sort((a, b) => String(b.date).localeCompare(String(a.date)))
    short.appealsCount = rows.length
    short.openAppeals = rows.filter((row) => OPEN_APPEAL_STATUSES.includes(String(row.status))).length
    short.lastAppealDate = sorted[0] ? String(sorted[0].date) : null
    short.lastAppealTopic = sorted[0] ? String(sorted[0].topic) : null
    short.lastAppealStatus = sorted[0] ? String(sorted[0].status) : null
  }

  const title = RELATED_TABLES.find((table) => table.id === tableId)?.title ?? tableId
  if (tableId !== 'history') {
    addHistory(details, title, 'Изменение')
  }
  saveChanges(id)
  clearCaches()
}

export async function createCitizen(fields: FieldValues): Promise<number> {
  await wait(500)
  const all = getAllCitizens()
  const id = all.length + 1
  const short: CitizenShort = {
    id,
    lastName: '',
    firstName: '',
    middleName: '',
    gender: 'Мужской',
    birthDate: dayjs().format('YYYY-MM-DD'),
    snils: '',
    phone: '',
    district: '',
    address: '',
    socialCategory: '',
    status: 'На проверке',
    hasBenefits: false,
    familySize: 1,
    registeredAt: dayjs().format('YYYY-MM-DD'),
    appealsCount: 0,
    openAppeals: 0,
    lastAppealTopic: null,
    lastAppealStatus: null,
    lastAppealDate: null,
  }

  const allFields: FieldValues = {
    ...fields,
    status: 'На проверке',
    registeredAt: short.registeredAt,
    caseNumber: `ЛД-${String(id).padStart(6, '0')}`,
    regRegion: 'Пермский край',
    regCity: 'г. Пермь',
  }
  syncShort(short, allFields)

  const related: Record<string, RelatedRow[]> = {}
  for (const table of RELATED_TABLES) {
    related[table.id] = []
  }
  const details: CitizenDetails = { id, fields: allFields, related }
  addHistory(details, 'Карточка', 'Создание')

  all.push(short)
  searchIndex.push(buildSearchText(short))
  detailsCache.set(id, details)
  saveChanges(id)
  clearCaches()
  return id
}

function countBy(list: CitizenShort[], getKey: (citizen: CitizenShort) => string | null): ChartItem[] {
  const counts = new Map<string, number>()
  for (const citizen of list) {
    const key = getKey(citizen)
    if (key) {
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

function countByMonth(list: CitizenShort[], getDate: (citizen: CitizenShort) => string | null): ChartItem[] {
  const months: string[] = []
  for (let i = 11; i >= 0; i--) {
    months.push(dayjs().subtract(i, 'month').format('YYYY-MM'))
  }
  const counts = new Map<string, number>(months.map((month) => [month, 0]))
  for (const citizen of list) {
    const date = getDate(citizen)
    if (!date) continue
    const month = date.slice(0, 7)
    if (counts.has(month)) {
      counts.set(month, (counts.get(month) ?? 0) + 1)
    }
  }
  return months.map((month) => ({
    label: dayjs(month + '-01').format('MMM YY'),
    value: counts.get(month) ?? 0,
  }))
}

const AGE_GROUPS = [
  { label: '0–17', from: 0, to: 17 },
  { label: '18–29', from: 18, to: 29 },
  { label: '30–44', from: 30, to: 44 },
  { label: '45–59', from: 45, to: 59 },
  { label: '60–74', from: 60, to: 74 },
  { label: '75+', from: 75, to: 200 },
]

export async function fetchDashboardStats(district: string): Promise<DashboardStats> {
  await wait(300)
  const cached = statsCache.get(district)
  if (cached) return cached

  const all = getAllCitizens()
  const list = district ? all.filter((citizen) => citizen.district === district) : all
  const monthStart = dayjs().startOf('month').format('YYYY-MM-DD')
  const lastMonthStart = dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
  const sameDayLastMonth = dayjs().subtract(1, 'month').format('YYYY-MM-DD')

  let active = 0
  let newThisMonth = 0
  let newLastMonth = 0
  let withBenefits = 0
  let openAppeals = 0
  let totalAppeals = 0
  let ageSum = 0
  let familySum = 0
  const ageGroups = AGE_GROUPS.map((group) => ({ label: group.label, male: 0, female: 0 }))

  for (const citizen of list) {
    const age = getAge(citizen.birthDate)
    if (citizen.status === 'Активен') active++
    if (citizen.registeredAt >= monthStart) newThisMonth++
    if (citizen.registeredAt >= lastMonthStart && citizen.registeredAt <= sameDayLastMonth) newLastMonth++
    if (citizen.hasBenefits) withBenefits++
    openAppeals += citizen.openAppeals
    totalAppeals += citizen.appealsCount
    ageSum += age
    familySum += citizen.familySize

    const groupIndex = AGE_GROUPS.findIndex((group) => age >= group.from && age <= group.to)
    if (groupIndex >= 0) {
      if (citizen.gender === 'Мужской') ageGroups[groupIndex].male++
      else ageGroups[groupIndex].female++
    }
  }

  const recentFrom = dayjs().subtract(14, 'day').format('YYYY-MM-DD')
  const recentAppeals = list
    .filter((citizen) => citizen.lastAppealDate && citizen.lastAppealDate >= recentFrom)
    .sort((a, b) => (b.lastAppealDate ?? '').localeCompare(a.lastAppealDate ?? ''))
    .slice(0, 8)

  const stats: DashboardStats = {
    total: list.length,
    active,
    newThisMonth,
    newLastMonth,
    withBenefits,
    openAppeals,
    totalAppeals,
    averageAge: list.length ? Math.round(ageSum / list.length) : 0,
    averageFamilySize: list.length ? Math.round((familySum / list.length) * 10) / 10 : 0,
    registrationsByMonth: countByMonth(list, (citizen) => citizen.registeredAt),
    appealsByMonth: countByMonth(list, (citizen) => citizen.lastAppealDate),
    ageGroups,
    categories: countBy(list, (citizen) => citizen.socialCategory),
    districts: countBy(all, (citizen) => citizen.district),
    appealStatuses: countBy(list, (citizen) => citizen.lastAppealStatus),
    appealTopics: countBy(list, (citizen) => citizen.lastAppealTopic).slice(0, 6),
    recentAppeals,
  }

  statsCache.set(district, stats)
  return stats
}
