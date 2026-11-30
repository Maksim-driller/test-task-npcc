import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import { BarChart } from '@mui/x-charts/BarChart'
import { LineChart, lineClasses } from '@mui/x-charts/LineChart'
import { PieChart } from '@mui/x-charts/PieChart'
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import StatCard from '../components/dashboard/StatCard'
import ChartCard from '../components/dashboard/ChartCard'
import RecentAppealsTable from '../components/dashboard/RecentAppealsTable'
import { useDashboardStats } from '../hooks/useCitizens'
import { DISTRICTS } from '../config/options'
import { formatNumber } from '../utils/format'

const Y_AXIS = [{ width: 56, valueFormatter: (value: number) => formatNumber(value) }]

const CHART_COLORS = ['#3b5bdb', '#7c4dff', '#1098ad', '#2f9e44', '#f08c00', '#d6336c', '#5c7cfa', '#868e96']

export default function DashboardPage() {
  const theme = useTheme()
  const [district, setDistrict] = useState('')
  const { data: stats, isLoading } = useDashboardStats(district)

  const trend = stats && stats.newLastMonth > 0
    ? Math.round(((stats.newThisMonth - stats.newLastMonth) / stats.newLastMonth) * 100)
    : 0
  const benefitsPercent = stats && stats.total > 0 ? Math.round((stats.withBenefits / stats.total) * 100) : 0
  const maxTopic = stats?.appealTopics[0]?.value ?? 1

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4">Дашборд</Typography>
          <Typography color="text.secondary">Основные показатели по картотеке граждан</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <TextField
            select
            label="Район"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            sx={{ width: 220, bgcolor: 'background.paper' }}
          >
            <MenuItem value="">Все районы</MenuItem>
            {DISTRICTS.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" component={RouterLink} to="/citizens" endIcon={<ArrowForwardIcon />}>
            Картотека
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Всего граждан"
            value={stats ? formatNumber(stats.total) : ''}
            caption={stats ? `активных: ${formatNumber(stats.active)}` : ''}
            icon={<PeopleAltOutlinedIcon />}
            color="primary"
            loading={isLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Новых за месяц"
            value={stats ? formatNumber(stats.newThisMonth) : ''}
            trend={trend}
            caption="к прошлому месяцу"
            icon={<PersonAddAltOutlinedIcon />}
            color="secondary"
            loading={isLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Получают меры поддержки"
            value={stats ? formatNumber(stats.withBenefits) : ''}
            caption={`${benefitsPercent}% от всех граждан`}
            icon={<VolunteerActivismOutlinedIcon />}
            color="success"
            loading={isLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Открытые обращения"
            value={stats ? formatNumber(stats.openAppeals) : ''}
            caption={stats ? `всего обращений: ${formatNumber(stats.totalAppeals)}` : ''}
            icon={<ForumOutlinedIcon />}
            color="warning"
            loading={isLoading}
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard title="Постановка на учёт" subtitle="Новые карточки за последние 12 месяцев" loading={isLoading}>
            {stats && (
              <LineChart
                height={300}
                xAxis={[{ scaleType: 'point', data: stats.registrationsByMonth.map((item) => item.label) }]}
                series={[
                  {
                    data: stats.registrationsByMonth.map((item) => item.value),
                    label: 'Новые граждане',
                    area: true,
                    color: theme.palette.primary.main,
                    curve: 'monotoneX',
                  },
                ]}
                yAxis={Y_AXIS}
                grid={{ horizontal: true }}
                hideLegend
                sx={{ [`& .${lineClasses.area}`]: { fillOpacity: 0.15 }, [`& .${lineClasses.line}`]: { strokeWidth: 2.5 } }}
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Социальные категории" subtitle="Распределение граждан" loading={isLoading}>
            {stats && (
              <PieChart
                height={300}
                series={[
                  {
                    data: stats.categories.map((item, index) => ({
                      id: item.label,
                      label: item.label,
                      value: item.value,
                      color: CHART_COLORS[index % CHART_COLORS.length],
                    })),
                    innerRadius: 60,
                    outerRadius: 110,
                    paddingAngle: 2,
                    cornerRadius: 4,
                    highlightScope: { fade: 'global', highlight: 'item' },
                  },
                ]}
                slotProps={{ legend: { direction: 'vertical', position: { vertical: 'middle', horizontal: 'end' } } }}
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 5 }}>
          <ChartCard
            title="Возрастная структура"
            subtitle={stats ? `Средний возраст — ${stats.averageAge} лет` : undefined}
            loading={isLoading}
          >
            {stats && (
              <BarChart
                height={300}
                xAxis={[{ scaleType: 'band', data: stats.ageGroups.map((item) => item.label) }]}
                series={[
                  { data: stats.ageGroups.map((item) => item.male), label: 'Мужчины', stack: 'gender', color: theme.palette.primary.main },
                  { data: stats.ageGroups.map((item) => item.female), label: 'Женщины', stack: 'gender', color: theme.palette.secondary.main },
                ]}
                borderRadius={6}
                yAxis={Y_AXIS}
                grid={{ horizontal: true }}
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Обращения по месяцам" subtitle="Дата последнего обращения" loading={isLoading}>
            {stats && (
              <BarChart
                height={300}
                xAxis={[{ scaleType: 'band', data: stats.appealsByMonth.map((item) => item.label) }]}
                series={[{ data: stats.appealsByMonth.map((item) => item.value), label: 'Обращения', color: '#1098ad' }]}
                borderRadius={6}
                yAxis={Y_AXIS}
                grid={{ horizontal: true }}
                hideLegend
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <ChartCard title="Охват поддержкой" subtitle="Доля получателей мер соцподдержки" loading={isLoading}>
            {stats && (
              <Box>
                <Gauge
                  height={200}
                  value={benefitsPercent}
                  startAngle={-110}
                  endAngle={110}
                  innerRadius="78%"
                  cornerRadius="50%"
                  text={({ value }) => `${value}%`}
                  sx={{
                    [`& .${gaugeClasses.valueText}`]: { fontSize: 32, fontWeight: 700 },
                    [`& .${gaugeClasses.valueArc}`]: { fill: theme.palette.success.main },
                  }}
                />
                <Stack direction="row" sx={{ mt: 1, justifyContent: 'space-around' }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6">{stats.averageFamilySize}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      средний размер семьи
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6">{stats.averageAge}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      средний возраст
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Граждане по районам" subtitle="По всей картотеке" loading={isLoading} height={320}>
            {stats && (
              <BarChart
                height={320}
                layout="horizontal"
                yAxis={[{ scaleType: 'band', data: stats.districts.map((item) => item.label), width: 150 }]}
                series={[{ data: stats.districts.map((item) => item.value), label: 'Граждан', color: theme.palette.primary.main }]}
                borderRadius={6}
                xAxis={[{ valueFormatter: (value: number) => formatNumber(value) }]}
                grid={{ vertical: true }}
                hideLegend
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Статусы обращений" subtitle="По последнему обращению" loading={isLoading} height={320}>
            {stats && (
              <PieChart
                height={320}
                series={[
                  {
                    data: stats.appealStatuses.map((item, index) => ({
                      id: item.label,
                      label: item.label,
                      value: item.value,
                      color: CHART_COLORS[(index + 2) % CHART_COLORS.length],
                    })),
                    innerRadius: 70,
                    outerRadius: 120,
                    paddingAngle: 2,
                    cornerRadius: 4,
                  },
                ]}
                slotProps={{ legend: { direction: 'horizontal', position: { vertical: 'bottom', horizontal: 'center' } } }}
              />
            )}
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard title="Популярные темы" subtitle="Темы последних обращений" loading={isLoading} height={320}>
            {stats && (
              <Stack spacing={2.25}>
                {stats.appealTopics.map((topic, index) => (
                  <Box key={topic.label}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2">{topic.label}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatNumber(topic.value)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(topic.value / maxTopic) * 100}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: 'grey.100',
                        '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: CHART_COLORS[index % CHART_COLORS.length] },
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            )}
          </ChartCard>
        </Grid>

        <Grid size={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Box>
                  <Typography variant="h6">Последние обращения</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Поступили за последние 14 дней
                  </Typography>
                </Box>
                <Button component={RouterLink} to="/citizens" endIcon={<ArrowForwardIcon />}>
                  Все граждане
                </Button>
              </Box>
              {stats && <RecentAppealsTable citizens={stats.recentAppeals} />}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
