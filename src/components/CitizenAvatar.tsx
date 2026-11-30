import { Avatar } from '@mui/material'
import { getInitials } from '../utils/format'

const COLORS = ['#3b5bdb', '#7c4dff', '#1098ad', '#2f9e44', '#f08c00', '#d6336c', '#5c7cfa', '#0ca678']

interface CitizenAvatarProps {
  citizen: { id: number; lastName: string; firstName: string }
  size?: number
}

export default function CitizenAvatar({ citizen, size = 40 }: CitizenAvatarProps) {
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        fontWeight: 600,
        bgcolor: COLORS[citizen.id % COLORS.length],
      }}
    >
      {getInitials(citizen)}
    </Avatar>
  )
}
