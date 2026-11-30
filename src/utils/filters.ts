import type { CitizenFilters } from '../types/citizen'

export const DEFAULT_FILTERS: CitizenFilters = {
  search: '',
  districts: [],
  categories: [],
  gender: '',
  status: '',
  ageFrom: 0,
  ageTo: 100,
  onlyWithBenefits: false,
  onlyWithOpenAppeals: false,
  registeredFrom: null,
  registeredTo: null,
}

export function countActiveFilters(filters: CitizenFilters): number {
  let count = 0
  if (filters.search) count++
  if (filters.districts.length) count++
  if (filters.categories.length) count++
  if (filters.gender) count++
  if (filters.status) count++
  if (filters.ageFrom !== 0 || filters.ageTo !== 100) count++
  if (filters.onlyWithBenefits) count++
  if (filters.onlyWithOpenAppeals) count++
  if (filters.registeredFrom || filters.registeredTo) count++
  return count
}
