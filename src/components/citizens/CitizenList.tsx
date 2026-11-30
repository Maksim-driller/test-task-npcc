import { useEffect, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  Badge,
  Box,
  Card,
  IconButton,
  LinearProgress,
  MenuItem,
  Skeleton,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import type { CitizenFilters, CitizenShort, CitizenSort, SortField } from '../../types/citizen'
import { PAGE_SIZE, useCitizensPage, useCitizensPages } from '../../hooks/useCitizens'
import CitizenAvatar from '../CitizenAvatar'
import StatusChip from '../StatusChip'
import { formatAge, formatDate, formatNumber, getFullName, pluralize } from '../../utils/format'

const ROW_HEIGHT = 64

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'registeredAt', label: 'Дата постановки на учёт' },
  { value: 'lastName', label: 'ФИО' },
  { value: 'birthDate', label: 'Дата рождения' },
  { value: 'appealsCount', label: 'Количество обращений' },
]

interface CitizenListProps {
  filters: CitizenFilters
  sort: CitizenSort
  onSortChange: (sort: CitizenSort) => void
  selectedId: number | null
  onSelect: (id: number) => void
  compact: boolean
}

export default function CitizenList({ filters, sort, onSortChange, selectedId, onSelect, compact }: CitizenListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const firstPage = useCitizensPage(filters, sort, 0)
  const total = firstPage.data?.total ?? 0

  const virtualizer = useVirtualizer({
    count: total,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  const virtualItems = virtualizer.getVirtualItems()
  const firstIndex = virtualItems[0]?.index ?? 0
  const lastIndex = virtualItems[virtualItems.length - 1]?.index ?? 0
  const visiblePages: number[] = []
  for (let page = Math.floor(firstIndex / PAGE_SIZE); page <= Math.floor(lastIndex / PAGE_SIZE); page++) {
    visiblePages.push(page)
  }

  const pageQueries = useCitizensPages(filters, sort, visiblePages)
  const loadedRows = new Map<number, CitizenShort>()
  visiblePages.forEach((page, i) => {
    const items = page === 0 ? firstPage.data?.items : pageQueries[i]?.data?.items
    items?.forEach((citizen, index) => loadedRows.set(page * PAGE_SIZE + index, citizen))
  })

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [filters, sort])

  const gridColumns = compact ? '2.4fr 1fr 110px' : '2.4fr 1.2fr 1.2fr 1.3fr 90px 120px'
  const isFetching = firstPage.isFetching || pageQueries.some((query) => query.isFetching)

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          px: 2.5,
          py: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6">
            {firstPage.isLoading ? 'Загрузка…' : `${formatNumber(total)} ${pluralize(total, 'гражданин', 'гражданина', 'граждан')}`}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            всего в картотеке {formatNumber(firstPage.data?.totalAll ?? 0)}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <TextField
            select
            label="Сортировка"
            value={sort.field}
            onChange={(event) => onSortChange({ ...sort, field: event.target.value as SortField })}
            sx={{ width: 270 }}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <Tooltip title={sort.direction === 'asc' ? 'По возрастанию' : 'По убыванию'}>
            <IconButton onClick={() => onSortChange({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' })}>
              {sort.direction === 'asc' ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box sx={{ height: 2 }}>{isFetching && <LinearProgress sx={{ height: 2 }} />}</Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: gridColumns,
          gap: 2,
          px: 2.5,
          py: 1,
          bgcolor: 'grey.50',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.secondary',
          fontSize: 12,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: 0.3,
        }}
      >
        <span>Гражданин</span>
        {!compact && <span>СНИЛС</span>}
        <span>Район</span>
        {!compact && <span>Категория</span>}
        {!compact && <span>Обращения</span>}
        <span>Статус</span>
      </Box>

      <Box ref={scrollRef} sx={{ flexGrow: 1, overflow: 'auto', minHeight: 300 }}>
        {!firstPage.isLoading && total === 0 && (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <SearchOffIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography>По заданным фильтрам никого не найдено</Typography>
          </Box>
        )}

        <Box sx={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualItems.map((virtualRow) => {
            const citizen = loadedRows.get(virtualRow.index)
            return (
              <Box
                key={virtualRow.key}
                onClick={() => citizen && onSelect(citizen.id)}
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: ROW_HEIGHT,
                  transform: `translateY(${virtualRow.start}px)`,
                  display: 'grid',
                  gridTemplateColumns: gridColumns,
                  alignItems: 'center',
                  gap: 2,
                  px: 2.5,
                  cursor: 'pointer',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  bgcolor: citizen && citizen.id === selectedId ? 'primary.light' : 'transparent',
                  '&:hover': { bgcolor: citizen && citizen.id === selectedId ? 'primary.light' : 'grey.50' },
                }}
              >
                {citizen ? <CitizenRow citizen={citizen} compact={compact} /> : <RowSkeleton compact={compact} />}
              </Box>
            )
          })}
        </Box>
      </Box>
    </Card>
  )
}

function CitizenRow({ citizen, compact }: { citizen: CitizenShort; compact: boolean }) {
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <CitizenAvatar citizen={citizen} size={36} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
            {getFullName(citizen)}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            {formatDate(citizen.birthDate)} · {formatAge(citizen.birthDate)}
          </Typography>
        </Box>
      </Box>
      {!compact && (
        <Typography variant="body2" color="text.secondary" noWrap>
          {citizen.snils}
        </Typography>
      )}
      <Typography variant="body2" noWrap>
        {citizen.district}
      </Typography>
      {!compact && (
        <Typography variant="body2" noWrap>
          {citizen.socialCategory}
        </Typography>
      )}
      {!compact && (
        <Box>
          <Tooltip title={`Всего: ${citizen.appealsCount}, открытых: ${citizen.openAppeals}`}>
            <Badge badgeContent={citizen.openAppeals} color="warning">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', fontSize: 14 }}>
                <ForumOutlinedIcon fontSize="small" />
                {citizen.appealsCount}
              </Box>
            </Badge>
          </Tooltip>
        </Box>
      )}
      <Box>
        <StatusChip status={citizen.status} />
      </Box>
    </>
  )
}

function RowSkeleton({ compact }: { compact: boolean }) {
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Skeleton variant="circular" width={36} height={36} />
        <Box sx={{ flexGrow: 1 }}>
          <Skeleton width="70%" />
          <Skeleton width="40%" />
        </Box>
      </Box>
      <Skeleton />
      {!compact && <Skeleton />}
      {!compact && <Skeleton />}
      {!compact && <Skeleton />}
      <Skeleton width={70} />
    </>
  )
}
