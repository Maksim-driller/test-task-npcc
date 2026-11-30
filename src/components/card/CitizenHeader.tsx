import { Box, Card, CardContent, Chip, Divider, Grid, LinearProgress, Stack, Typography } from '@mui/material'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import MailOutlinedIcon from '@mui/icons-material/MailOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import type { CitizenDetails, CitizenShort } from '../../types/citizen'
import CitizenAvatar from '../CitizenAvatar'
import StatusChip from '../StatusChip'
import { ALL_FIELDS } from '../../config/sections'
import { formatAge, formatDate, getFullName, isEmptyValue } from '../../utils/format'

interface CitizenHeaderProps {
  short: CitizenShort
  details: CitizenDetails
}

export default function CitizenHeader({ short, details }: CitizenHeaderProps) {
  const fields = details.fields
  const filled = ALL_FIELDS.filter((field) => !isEmptyValue(fields[field.name])).length
  const completeness = Math.round((filled / ALL_FIELDS.length) * 100)
  const benefits = Array.isArray(fields.benefitCategories) ? fields.benefitCategories.length : 0

  const contacts = [
    { icon: <PhoneOutlinedIcon fontSize="small" />, text: short.phone },
    { icon: <MailOutlinedIcon fontSize="small" />, text: fields.email ? String(fields.email) : 'Email не указан' },
    { icon: <HomeOutlinedIcon fontSize="small" />, text: short.address },
    { icon: <BadgeOutlinedIcon fontSize="small" />, text: `СНИЛС ${short.snils}` },
  ]

  const stats = [
    { label: 'Членов семьи', value: details.related.family?.length ?? 0 },
    { label: 'Обращений', value: details.related.appeals?.length ?? 0 },
    { label: 'Открытых', value: short.openAppeals },
    { label: 'Льгот', value: benefits },
  ]

  return (
    <Card>
      <Box sx={{ height: 72, background: 'linear-gradient(120deg, #3b5bdb 0%, #7c4dff 100%)' }} />
      <CardContent sx={{ pt: 0 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-end', mt: -4 }}>
              <Box sx={{ border: '4px solid #fff', borderRadius: '50%' }}>
                <CitizenAvatar citizen={short} size={96} />
              </Box>
              <Box sx={{ pb: 0.5, minWidth: 0 }}>
                <Typography variant="h5">{getFullName(short)}</Typography>
                <Typography color="text.secondary" variant="body2">
                  {formatDate(short.birthDate)} · {formatAge(short.birthDate)} · {short.gender}
                </Typography>
              </Box>
            </Box>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2 }}>
              <StatusChip status={short.status} size="medium" />
              <Chip label={short.socialCategory} />
              <Chip label={`${short.district} район`} variant="outlined" />
              <Chip label={String(fields.caseNumber ?? '')} variant="outlined" />
              {Array.isArray(fields.tags) &&
                fields.tags.map((tag) => <Chip key={tag} label={tag} color="secondary" variant="outlined" />)}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }} sx={{ pt: { md: 2 } }}>
            <Stack spacing={1.25}>
              {contacts.map((contact) => (
                <Box key={contact.text} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
                  {contact.icon}
                  <Typography variant="body2" color="text.primary">
                    {contact.text}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2.5 }} />

        <Grid container spacing={2}>
          {stats.map((item) => (
            <Grid key={item.label} size={{ xs: 6, sm: 3, md: 2 }}>
              <Typography variant="h5">{item.value}</Typography>
              <Typography variant="caption" color="text.secondary">
                {item.label}
              </Typography>
            </Grid>
          ))}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Заполненность анкеты
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {filled} из {ALL_FIELDS.length} · {completeness}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={completeness}
              color={completeness > 70 ? 'success' : 'warning'}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
