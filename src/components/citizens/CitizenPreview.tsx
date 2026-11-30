import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useCitizen } from '../../hooks/useCitizens'
import CitizenAvatar from '../CitizenAvatar'
import StatusChip from '../StatusChip'
import InfoRow from '../InfoRow'
import { RELATED_TABLES } from '../../config/relatedTables'
import { formatAge, formatDate, getFullName } from '../../utils/format'

interface CitizenPreviewProps {
  id: number
  onClose: () => void
}

export default function CitizenPreview({ id, onClose }: CitizenPreviewProps) {
  const { data, isLoading, isError } = useCitizen(id)
  const [tab, setTab] = useState('info')

  if (isError) {
    return (
      <Card sx={{ p: 3 }}>
        <Alert severity="error">Не удалось загрузить карточку</Alert>
      </Card>
    )
  }

  if (isLoading || !data) {
    return (
      <Card sx={{ p: 3, height: '100%' }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
          <Skeleton variant="circular" width={64} height={64} />
          <Box sx={{ flexGrow: 1 }}>
            <Skeleton width="80%" height={32} />
            <Skeleton width="40%" />
          </Box>
        </Stack>
        {Array.from({ length: 10 }).map((_, index) => (
          <Skeleton key={index} height={32} />
        ))}
      </Card>
    )
  }

  const { short, details } = data
  const fields = details.fields
  const family = details.related.family ?? []
  const appeals = details.related.appeals ?? []
  const benefits = Array.isArray(fields.benefitCategories) ? fields.benefitCategories : []

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.5, pb: 0 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <CitizenAvatar citizen={short} size={64} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" sx={{ lineHeight: 1.3 }}>
              {getFullName(short)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {String(fields.caseNumber)} · {formatAge(short.birthDate)}
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <StatusChip status={short.status} />
              <Chip size="small" label={short.socialCategory} />
              {short.openAppeals > 0 && <Chip size="small" color="warning" label={`Открытых обращений: ${short.openAppeals}`} />}
            </Stack>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          component={RouterLink}
          to={`/citizens/${short.id}`}
          endIcon={<OpenInNewIcon />}
        >
          Открыть карточку
        </Button>

        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" sx={{ mt: 1 }}>
          <Tab value="info" label="Сведения" />
          <Tab value="family" label={`Семья (${family.length})`} />
          <Tab value="appeals" label={`Обращения (${appeals.length})`} />
          <Tab value="sections" label="Разделы" />
        </Tabs>
      </Box>
      <Divider />

      <Box sx={{ p: 2.5, overflow: 'auto', flexGrow: 1 }}>
        {tab === 'info' && (
          <Box>
            <InfoRow label="Дата рождения">{formatDate(short.birthDate)}</InfoRow>
            <InfoRow label="Пол">{short.gender}</InfoRow>
            <InfoRow label="СНИЛС">{short.snils}</InfoRow>
            <InfoRow label="Телефон">{short.phone}</InfoRow>
            <InfoRow label="Email">{fields.email ? String(fields.email) : '—'}</InfoRow>
            <InfoRow label="Адрес">{short.address}</InfoRow>
            <InfoRow label="Район">{short.district}</InfoRow>
            <InfoRow label="Занятость">{String(fields.employmentStatus ?? '—')}</InfoRow>
            <InfoRow label="Образование">{String(fields.educationLevel ?? '—')}</InfoRow>
            <InfoRow label="Льготы">
              {benefits.length === 0 ? (
                '—'
              ) : (
                <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {benefits.map((benefit) => (
                    <Chip key={benefit} label={benefit} size="small" color="success" variant="outlined" />
                  ))}
                </Stack>
              )}
            </InfoRow>
            <InfoRow label="На учёте с">{formatDate(short.registeredAt)}</InfoRow>
            <InfoRow label="Ответственный">{String(fields.responsible ?? '—')}</InfoRow>
          </Box>
        )}

        {tab === 'family' && (
          <List disablePadding>
            {family.length === 0 && <Typography color="text.secondary">Члены семьи не указаны</Typography>}
            {family.map((member) => (
              <Box
                key={member.id}
                sx={{ display: 'flex', justifyContent: 'space-between', py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {String(member.fullName)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {String(member.relation)} · {formatDate(String(member.birthDate))}
                  </Typography>
                </Box>
                {member.livesTogether === true && <Chip size="small" label="Проживает вместе" />}
              </Box>
            ))}
          </List>
        )}

        {tab === 'appeals' && (
          <Box>
            {appeals.length === 0 && <Typography color="text.secondary">Обращений нет</Typography>}
            {appeals.map((appeal) => (
              <Box
                key={appeal.id}
                sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {String(appeal.topic)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {String(appeal.number)} · {formatDate(String(appeal.date))} · {String(appeal.channel)}
                  </Typography>
                </Box>
                <StatusChip status={String(appeal.status)} />
              </Box>
            ))}
          </Box>
        )}

        {tab === 'sections' && (
          <List dense disablePadding>
            {RELATED_TABLES.map((table) => (
              <ListItemButton
                key={table.id}
                component={RouterLink}
                to={`/citizens/${short.id}?tab=${table.id}`}
                sx={{ borderRadius: 2 }}
              >
                <ListItemText primary={table.title} />
                <Chip size="small" label={details.related[table.id]?.length ?? 0} sx={{ mr: 1 }} />
                <ChevronRightIcon fontSize="small" color="action" />
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>
    </Card>
  )
}
