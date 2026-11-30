import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  Grid,
  Link,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { useCitizen } from '../hooks/useCitizens'
import { SECTIONS } from '../config/sections'
import { RELATED_TABLES } from '../config/relatedTables'
import CitizenHeader from '../components/card/CitizenHeader'
import SectionForm from '../components/card/SectionForm'
import RelatedTable from '../components/card/RelatedTable'
import { getFullName, isEmptyValue } from '../utils/format'

export default function CitizenPage() {
  const params = useParams()
  const id = Number(params.id)
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') ?? 'main'
  const { data, isLoading, isError } = useCitizen(Number.isNaN(id) ? null : id)

  function selectTab(value: string) {
    setSearchParams({ tab: value }, { replace: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isError || Number.isNaN(id)) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          Карточка не найдена
        </Alert>
        <Button component={RouterLink} to="/citizens" startIcon={<ArrowBackIcon />}>
          К картотеке
        </Button>
      </Box>
    )
  }

  if (isLoading || !data) {
    return (
      <Box>
        <Skeleton variant="rounded" height={260} sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 3 }}>
            <Skeleton variant="rounded" height={500} />
          </Grid>
          <Grid size={{ xs: 12, md: 9 }}>
            <Skeleton variant="rounded" height={500} />
          </Grid>
        </Grid>
      </Box>
    )
  }

  const { short, details } = data
  const section = SECTIONS.find((item) => item.id === tab)
  const table = RELATED_TABLES.find((item) => item.id === tab)

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Главная
        </Link>
        <Link component={RouterLink} to="/citizens" underline="hover" color="inherit">
          Картотека
        </Link>
        <Typography color="text.primary">{getFullName(short)}</Typography>
      </Breadcrumbs>

      <CitizenHeader short={short} details={details} />

      <Grid container spacing={3} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, md: 4, lg: 3 }}>
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <TextField select label="Раздел" value={tab} onChange={(event) => selectTab(event.target.value)} sx={{ bgcolor: 'background.paper' }}>
              {SECTIONS.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.title}
                </MenuItem>
              ))}
              {RELATED_TABLES.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.title} ({details.related[item.id]?.length ?? 0})
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <Card sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 80, maxHeight: 'calc(100vh - 100px)', overflow: 'auto' }}>
            <List dense subheader={<ListSubheader sx={{ fontWeight: 700 }}>Анкета · {SECTIONS.length} разделов</ListSubheader>}>
              {SECTIONS.map((item) => {
                const filled = item.fields.filter((field) => !isEmptyValue(details.fields[field.name])).length
                return (
                  <ListItemButton key={item.id} selected={tab === item.id} onClick={() => selectTab(item.id)} sx={{ mx: 1, borderRadius: 2 }}>
                    <ListItemText primary={item.title} />
                    <Typography variant="caption" color="text.secondary">
                      {filled}/{item.fields.length}
                    </Typography>
                  </ListItemButton>
                )
              })}
            </List>
            <List dense subheader={<ListSubheader sx={{ fontWeight: 700 }}>Связанные данные · {RELATED_TABLES.length}</ListSubheader>}>
              {RELATED_TABLES.map((item) => {
                const count = details.related[item.id]?.length ?? 0
                return (
                  <ListItemButton key={item.id} selected={tab === item.id} onClick={() => selectTab(item.id)} sx={{ mx: 1, borderRadius: 2 }}>
                    <ListItemText primary={item.title} />
                    <Chip size="small" label={count} color={count > 0 ? 'primary' : 'default'} variant={count > 0 ? 'filled' : 'outlined'} />
                  </ListItemButton>
                )
              })}
            </List>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8, lg: 9 }}>
          {section && <SectionForm key={`${id}-${section.id}`} citizenId={id} section={section} values={details.fields} />}
          {table && <RelatedTable key={`${id}-${table.id}`} citizenId={id} table={table} rows={details.related[table.id] ?? []} />}
          {!section && !table && <Alert severity="warning">Раздел не найден</Alert>}
        </Grid>
      </Grid>
    </Box>
  )
}
