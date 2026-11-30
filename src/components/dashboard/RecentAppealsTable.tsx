import { useNavigate } from 'react-router-dom'
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import type { CitizenShort } from '../../types/citizen'
import CitizenAvatar from '../CitizenAvatar'
import StatusChip from '../StatusChip'
import { formatDate, getFullName } from '../../utils/format'

interface RecentAppealsTableProps {
  citizens: CitizenShort[]
}

export default function RecentAppealsTable({ citizens }: RecentAppealsTableProps) {
  const navigate = useNavigate()

  if (citizens.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
        За последние две недели обращений нет
      </Typography>
    )
  }

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Гражданин</TableCell>
            <TableCell>Тема</TableCell>
            <TableCell>Район</TableCell>
            <TableCell>Дата</TableCell>
            <TableCell>Статус</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {citizens.map((citizen) => (
            <TableRow
              key={citizen.id}
              hover
              sx={{ cursor: 'pointer', '& td': { py: 1.25 } }}
              onClick={() => navigate(`/citizens/${citizen.id}?tab=appeals`)}
            >
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <CitizenAvatar citizen={citizen} size={32} />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {getFullName(citizen)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {citizen.phone}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>{citizen.lastAppealTopic}</TableCell>
              <TableCell>{citizen.district}</TableCell>
              <TableCell>{formatDate(citizen.lastAppealDate)}</TableCell>
              <TableCell>
                <StatusChip status={citizen.lastAppealStatus} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
