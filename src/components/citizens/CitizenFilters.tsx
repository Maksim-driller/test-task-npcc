import { useState } from 'react'
import {
  Autocomplete,
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Slider,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs from 'dayjs'
import SearchIcon from '@mui/icons-material/Search'
import TuneIcon from '@mui/icons-material/Tune'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import type { CitizenFilters as Filters } from '../../types/citizen'
import { CITIZEN_STATUSES, DISTRICTS, SOCIAL_CATEGORIES } from '../../config/options'
import { countActiveFilters, DEFAULT_FILTERS } from '../../utils/filters'

interface CitizenFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function CitizenFilters({ filters, onChange }: CitizenFiltersProps) {
  const [expanded, setExpanded] = useState(false)
  const [ageRange, setAgeRange] = useState<number[]>([filters.ageFrom, filters.ageTo])
  const activeCount = countActiveFilters(filters)

  function update(changes: Partial<Filters>) {
    onChange({ ...filters, ...changes })
  }

  function handleReset() {
    setAgeRange([0, 100])
    onChange(DEFAULT_FILTERS)
  }

  return (
    <Card>
      <CardContent sx={{ pb: '16px !important' }}>
        <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              value={filters.search}
              onChange={(event) => update({ search: event.target.value })}
              placeholder="ФИО, СНИЛС или телефон"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Autocomplete
              multiple
              limitTags={1}
              size="small"
              options={DISTRICTS}
              value={filters.districts}
              onChange={(_, value) => update({ districts: value })}
              renderInput={(params) => <TextField {...params} placeholder={filters.districts.length ? '' : 'Район'} />}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Autocomplete
              multiple
              limitTags={1}
              size="small"
              options={SOCIAL_CATEGORIES}
              value={filters.categories}
              onChange={(_, value) => update({ categories: value })}
              renderInput={(params) => <TextField {...params} placeholder={filters.categories.length ? '' : 'Категория'} />}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', gap: 1 }}>
            <Badge badgeContent={activeCount} color="primary" sx={{ flexGrow: 1 }}>
              <Button
                fullWidth
                variant={expanded ? 'contained' : 'outlined'}
                startIcon={<TuneIcon />}
                onClick={() => setExpanded(!expanded)}
              >
                Фильтры
              </Button>
            </Badge>
          </Grid>
        </Grid>

        <Collapse in={expanded}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
                Пол
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                fullWidth
                value={filters.gender}
                onChange={(_, value) => update({ gender: value ?? '' })}
              >
                <ToggleButton value="">Все</ToggleButton>
                <ToggleButton value="Мужской">Муж.</ToggleButton>
                <ToggleButton value="Женский">Жен.</ToggleButton>
              </ToggleButtonGroup>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
                Статус
              </Typography>
              <TextField select value={filters.status} onChange={(event) => update({ status: event.target.value })}>
                <MenuItem value="">Все статусы</MenuItem>
                {CITIZEN_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
                Возраст: {ageRange[0]} – {ageRange[1]} лет
              </Typography>
              <Box sx={{ px: 1 }}>
                <Slider
                  size="small"
                  value={ageRange}
                  min={0}
                  max={100}
                  onChange={(_, value) => setAgeRange(value as number[])}
                  onChangeCommitted={(_, value) => {
                    const [from, to] = value as number[]
                    update({ ageFrom: from, ageTo: to })
                  }}
                  valueLabelDisplay="auto"
                />
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <DatePicker
                label="На учёте с"
                value={filters.registeredFrom ? dayjs(filters.registeredFrom) : null}
                onChange={(date) => update({ registeredFrom: date && date.isValid() ? date.format('YYYY-MM-DD') : null })}
                slotProps={{ textField: { size: 'small', fullWidth: true }, field: { clearable: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <DatePicker
                label="На учёте по"
                value={filters.registeredTo ? dayjs(filters.registeredTo) : null}
                onChange={(date) => update({ registeredTo: date && date.isValid() ? date.format('YYYY-MM-DD') : null })}
                slotProps={{ textField: { size: 'small', fullWidth: true }, field: { clearable: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              <FormControlLabel
                control={
                  <Switch checked={filters.onlyWithBenefits} onChange={(event) => update({ onlyWithBenefits: event.target.checked })} />
                }
                label="Получают льготы"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={filters.onlyWithOpenAppeals}
                    onChange={(event) => update({ onlyWithOpenAppeals: event.target.checked })}
                  />
                }
                label="Есть открытые обращения"
              />
              <Box sx={{ flexGrow: 1 }} />
              <Button color="inherit" startIcon={<RestartAltIcon />} onClick={handleReset} disabled={activeCount === 0}>
                Сбросить
              </Button>
            </Grid>
          </Grid>
        </Collapse>
      </CardContent>
    </Card>
  )
}
