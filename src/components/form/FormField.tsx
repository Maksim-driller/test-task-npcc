import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Rating,
  Slider,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs from 'dayjs'
import type { FieldConfig, FieldValue } from '../../types/citizen'
import { formatPhone, formatSnils } from '../../utils/format'

interface FormFieldProps {
  field: FieldConfig
  value: FieldValue | undefined
  onChange: (value: FieldValue) => void
  onBlur?: () => void
  error?: string
}

export default function FormField({ field, value, onChange, onBlur, error }: FormFieldProps) {
  const label = field.required ? `${field.label} *` : field.label
  const options = field.options ?? []
  const helperText = error ?? field.helperText

  switch (field.type) {
    case 'select':
      return (
        <TextField
          select
          label={label}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value || null)}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
        >
          {!field.required && (
            <MenuItem value="">
              <em>Не указано</em>
            </MenuItem>
          )}
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      )

    case 'multiselect':
      return (
        <Autocomplete
          multiple
          options={options}
          value={Array.isArray(value) ? value : []}
          onChange={(_, newValue) => onChange(newValue)}
          onBlur={onBlur}
          disableCloseOnSelect
          size="small"
          renderInput={(params) => <TextField {...params} label={label} error={Boolean(error)} helperText={helperText} />}
        />
      )

    case 'tags':
      return (
        <Autocomplete
          multiple
          freeSolo
          options={options}
          value={Array.isArray(value) ? value : []}
          onChange={(_, newValue) => onChange(newValue)}
          onBlur={onBlur}
          size="small"
          renderValue={(selected, getItemProps) =>
            selected.map((option, index) => {
              const { key, ...itemProps } = getItemProps({ index })
              return <Chip key={key} label={option} size="small" color="primary" variant="outlined" {...itemProps} />
            })
          }
          renderInput={(params) => (
            <TextField {...params} label={label} error={Boolean(error)} helperText={helperText ?? 'Можно ввести своё значение и нажать Enter'} />
          )}
        />
      )

    case 'autocomplete':
      return (
        <Autocomplete
          freeSolo
          options={options}
          value={typeof value === 'string' ? value : null}
          onChange={(_, newValue) => onChange(newValue)}
          onInputChange={(_, newValue) => onChange(newValue || null)}
          onBlur={onBlur}
          size="small"
          renderInput={(params) => <TextField {...params} label={label} error={Boolean(error)} helperText={helperText} />}
        />
      )

    case 'radio':
      return (
        <FormControl error={Boolean(error)}>
          <FormLabel sx={{ fontSize: 13 }}>{label}</FormLabel>
          <RadioGroup row value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
            {options.map((option) => (
              <FormControlLabel
                key={option}
                value={option}
                control={<Radio size="small" />}
                label={option}
                slotProps={{ typography: { sx: { fontSize: 14 } } }}
              />
            ))}
          </RadioGroup>
          {helperText && <FormHelperText>{helperText}</FormHelperText>}
        </FormControl>
      )

    case 'switch':
      return (
        <FormControlLabel
          sx={{ mt: 0.5 }}
          control={<Switch checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />}
          label={field.label}
          slotProps={{ typography: { sx: { fontSize: 14 } } }}
        />
      )

    case 'checkbox':
      return (
        <FormControl error={Boolean(error)}>
          <FormControlLabel
            control={<Checkbox checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />}
            label={label}
            slotProps={{ typography: { sx: { fontSize: 14 } } }}
          />
          {error && <FormHelperText>{error}</FormHelperText>}
        </FormControl>
      )

    case 'date':
      return (
        <DatePicker
          label={label}
          value={typeof value === 'string' ? dayjs(value) : null}
          onChange={(date) => onChange(date && date.isValid() ? date.format('YYYY-MM-DD') : null)}
          slotProps={{
            textField: { size: 'small', fullWidth: true, error: Boolean(error), helperText, onBlur },
            field: { clearable: true },
          }}
        />
      )

    case 'rating':
      return (
        <Box>
          <Typography variant="caption" color="text.secondary" component="div">
            {label}
          </Typography>
          <Rating
            value={typeof value === 'number' ? value : null}
            max={field.max ?? 5}
            onChange={(_, newValue) => onChange(newValue)}
          />
        </Box>
      )

    case 'slider':
      return (
        <Box sx={{ px: 1 }}>
          <Typography variant="caption" color="text.secondary" component="div">
            {label}: {typeof value === 'number' ? value : 0}
          </Typography>
          <Slider
            size="small"
            value={typeof value === 'number' ? value : 0}
            min={field.min ?? 0}
            max={field.max ?? 10}
            step={1}
            marks
            valueLabelDisplay="auto"
            onChange={(_, newValue) => onChange(newValue as number)}
          />
        </Box>
      )

    case 'number':
      return (
        <TextField
          type="number"
          label={label}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
          slotProps={{
            htmlInput: { min: field.min, max: field.max },
            input: field.unit ? { endAdornment: <InputAdornment position="end">{field.unit}</InputAdornment> } : undefined,
          }}
        />
      )

    case 'textarea':
      return (
        <TextField
          multiline
          minRows={3}
          label={label}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value || null)}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
        />
      )

    case 'phone':
      return (
        <TextField
          label={label}
          value={value ?? ''}
          placeholder="+7 (900) 000-00-00"
          onChange={(event) => onChange(formatPhone(event.target.value) || null)}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
          slotProps={{ htmlInput: { inputMode: 'tel' } }}
        />
      )

    case 'snils':
      return (
        <TextField
          label={label}
          value={value ?? ''}
          placeholder="000-000-000 00"
          onChange={(event) => onChange(formatSnils(event.target.value) || null)}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
        />
      )

    default:
      return (
        <TextField
          type={field.type === 'email' ? 'email' : 'text'}
          label={label}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value || null)}
          onBlur={onBlur}
          error={Boolean(error)}
          helperText={helperText}
        />
      )
  }
}
