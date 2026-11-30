import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createCitizen,
  fetchCitizen,
  fetchCitizens,
  fetchDashboardStats,
  updateCitizenSection,
  updateRelatedTable,
} from '../api/citizensApi'
import type { CitizenFilters, CitizenSort, FieldValues, RelatedRow } from '../types/citizen'

export const PAGE_SIZE = 100

export function useCitizensPage(filters: CitizenFilters, sort: CitizenSort, page: number) {
  return useQuery({
    queryKey: ['citizens', filters, sort, page],
    queryFn: () => fetchCitizens(filters, sort, page * PAGE_SIZE, PAGE_SIZE),
    placeholderData: (previous) => previous,
  })
}

export function useCitizensPages(filters: CitizenFilters, sort: CitizenSort, pages: number[]) {
  return useQueries({
    queries: pages.map((page) => ({
      queryKey: ['citizens', filters, sort, page],
      queryFn: () => fetchCitizens(filters, sort, page * PAGE_SIZE, PAGE_SIZE),
    })),
  })
}

export function useCitizen(id: number | null) {
  return useQuery({
    queryKey: ['citizen', id],
    queryFn: () => fetchCitizen(id as number),
    enabled: id !== null,
  })
}

export function useDashboardStats(district: string) {
  return useQuery({
    queryKey: ['stats', district],
    queryFn: () => fetchDashboardStats(district),
    placeholderData: (previous) => previous,
  })
}

function useInvalidateCitizen() {
  const queryClient = useQueryClient()
  return (id: number) => {
    queryClient.invalidateQueries({ queryKey: ['citizen', id] })
    queryClient.invalidateQueries({ queryKey: ['citizens'] })
    queryClient.invalidateQueries({ queryKey: ['stats'] })
  }
}

export function useUpdateSection(id: number) {
  const invalidate = useInvalidateCitizen()
  return useMutation({
    mutationFn: ({ title, values }: { title: string; values: FieldValues }) => updateCitizenSection(id, title, values),
    onSuccess: () => invalidate(id),
  })
}

export function useUpdateRelated(id: number) {
  const invalidate = useInvalidateCitizen()
  return useMutation({
    mutationFn: ({ tableId, rows }: { tableId: string; rows: RelatedRow[] }) => updateRelatedTable(id, tableId, rows),
    onSuccess: () => invalidate(id),
  })
}

export function useCreateCitizen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (fields: FieldValues) => createCitizen(fields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['citizens'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}
