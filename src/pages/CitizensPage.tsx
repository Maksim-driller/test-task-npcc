import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router-dom'
import { Box, Button, Drawer, Typography, useMediaQuery, useTheme } from '@mui/material'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import CitizenFilters from '../components/citizens/CitizenFilters'
import CitizenList from '../components/citizens/CitizenList'
import CitizenPreview from '../components/citizens/CitizenPreview'
import { useDebounce } from '../hooks/useDebounce'
import { DEFAULT_FILTERS } from '../utils/filters'
import type { CitizenFilters as Filters, CitizenSort } from '../types/citizen'

export default function CitizensPage() {
  const theme = useTheme()
  const isWide = useMediaQuery(theme.breakpoints.up('xl'))
  const [searchParams, setSearchParams] = useSearchParams()

  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS, search: searchParams.get('search') ?? '' })
  const [sort, setSort] = useState<CitizenSort>({ field: 'registeredAt', direction: 'desc' })
  const debouncedFilters = useDebounce(filters, 300)

  const selectedParam = searchParams.get('selected')
  const selectedId = selectedParam ? Number(selectedParam) : null

  const [lastSearchParam, setLastSearchParam] = useState(searchParams.get('search'))
  const searchParam = searchParams.get('search')
  if (searchParam !== lastSearchParam) {
    setLastSearchParam(searchParam)
    setFilters({ ...DEFAULT_FILTERS, search: searchParam ?? '' })
  }

  function handleSelect(id: number | null) {
    const params = new URLSearchParams(searchParams)
    params.delete('search')
    if (id === null) {
      params.delete('selected')
    } else {
      params.set('selected', String(id))
    }
    setSearchParams(params, { replace: true })
  }

  const preview = selectedId !== null && (
    <CitizenPreview key={selectedId} id={selectedId} onClose={() => handleSelect(null)} />
  )

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4">Картотека граждан</Typography>
          <Typography color="text.secondary">Поиск, фильтрация и просмотр карточек</Typography>
        </Box>
        <Button variant="contained" component={RouterLink} to="/citizens/new" startIcon={<PersonAddAltOutlinedIcon />}>
          Новая карточка
        </Button>
      </Box>

      <CitizenFilters filters={filters} onChange={setFilters} />

      <Box sx={{ display: 'flex', gap: 2.5, mt: 2.5, height: 'calc(100vh - 290px)', minHeight: 520 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <CitizenList
            filters={debouncedFilters}
            sort={sort}
            onSortChange={setSort}
            selectedId={selectedId}
            onSelect={handleSelect}
            compact={isWide && selectedId !== null}
          />
        </Box>
        {isWide && selectedId !== null && <Box sx={{ width: 460, flexShrink: 0 }}>{preview}</Box>}
      </Box>

      {!isWide && (
        <Drawer
          anchor="right"
          open={selectedId !== null}
          onClose={() => handleSelect(null)}
          sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 480 }, borderRadius: 0 } }}
        >
          {preview}
        </Drawer>
      )}
    </Box>
  )
}
