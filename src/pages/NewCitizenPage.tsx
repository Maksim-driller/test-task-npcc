import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Link,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CheckIcon from '@mui/icons-material/Check'
import type { FieldConfig, FieldValues } from '../types/citizen'
import { getField } from '../config/sections'
import FormField from '../components/form/FormField'
import FieldView from '../components/card/FieldView'
import { useCreateCitizen } from '../hooks/useCitizens'
import { getFieldRules } from '../utils/validation'
import { isEmptyValue } from '../utils/format'

interface WizardStep {
  title: string
  description: string
  fields: string[]
}

const STEPS: WizardStep[] = [
  {
    title: 'Личные данные',
    description: 'ФИО, дата рождения и основные идентификаторы',
    fields: ['lastName', 'firstName', 'middleName', 'gender', 'birthDate', 'birthPlace', 'citizenship', 'maritalStatus', 'snils', 'inn', 'language'],
  },
  {
    title: 'Документы',
    description: 'Документ, удостоверяющий личность, и полис ОМС',
    fields: ['docType', 'docSeries', 'docNumber', 'docIssueDate', 'docDivisionCode', 'docIssuedBy', 'omsPolicy', 'omsCompany'],
  },
  {
    title: 'Адрес и контакты',
    description: 'Адрес регистрации и способы связи',
    fields: ['district', 'regStreet', 'regHouse', 'regBuilding', 'regApartment', 'regPostcode', 'phone', 'email', 'messengers', 'preferredContact', 'notificationsConsent'],
  },
  {
    title: 'Социальный статус',
    description: 'Категория, льготы, занятость и образование',
    fields: ['socialCategory', 'benefitCategories', 'hasBenefits', 'disabilityGroup', 'employmentStatus', 'educationLevel', 'familyIncome', 'responsible', 'priority', 'notes'],
  },
]

const CONSENT_FIELD: FieldConfig = {
  name: 'personalDataConsent',
  label: 'Гражданин дал согласие на обработку персональных данных',
  type: 'checkbox',
  required: true,
}

function getDefaultValues(): FieldValues {
  const values: FieldValues = {}
  for (const step of STEPS) {
    for (const name of step.fields) {
      const field = getField(name)
      if (field.type === 'switch' || field.type === 'checkbox') values[name] = false
      else if (field.type === 'multiselect' || field.type === 'tags') values[name] = []
      else values[name] = null
    }
  }
  values.citizenship = 'Российская Федерация'
  values.docType = 'Паспорт гражданина РФ'
  values.language = 'Русский'
  values.priority = 'Обычный'
  values.personalDataConsent = false
  return values
}

export default function NewCitizenPage() {
  const navigate = useNavigate()
  const [activeStep, setActiveStep] = useState(0)
  const createCitizen = useCreateCitizen()
  const { control, trigger, handleSubmit, getValues } = useForm<FieldValues>({
    defaultValues: getDefaultValues(),
    mode: 'onTouched',
  })

  const isReviewStep = activeStep === STEPS.length

  async function goNext() {
    const isValid = await trigger(STEPS[activeStep].fields)
    if (isValid) {
      setActiveStep(activeStep + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function onSubmit(values: FieldValues) {
    const id = await createCitizen.mutateAsync(values)
    navigate(`/citizens/${id}`)
  }

  function renderField(field: FieldConfig) {
    return (
      <Controller
        name={field.name}
        control={control}
        rules={getFieldRules(field)}
        render={({ field: controllerField, fieldState }) => (
          <FormField
            field={field}
            value={controllerField.value}
            onChange={controllerField.onChange}
            onBlur={controllerField.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
    )
  }

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Главная
        </Link>
        <Link component={RouterLink} to="/citizens" underline="hover" color="inherit">
          Картотека
        </Link>
        <Typography color="text.primary">Новая карточка</Typography>
      </Breadcrumbs>

      <Typography variant="h4">Новая карточка гражданина</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Заполните основные сведения. Остальные разделы можно дополнить позже в карточке.
      </Typography>

      <Card>
        <CardContent sx={{ py: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEPS.map((step) => (
              <Step key={step.title}>
                <StepLabel>{step.title}</StepLabel>
              </Step>
            ))}
            <Step>
              <StepLabel>Проверка</StepLabel>
            </Step>
          </Stepper>
        </CardContent>
        <Divider />

        <CardContent component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ p: { xs: 2, md: 4 } }}>
          {!isReviewStep && (
            <>
              <Typography variant="h6">{STEPS[activeStep].title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {STEPS[activeStep].description}
              </Typography>
              <Grid container spacing={2.5}>
                {STEPS[activeStep].fields.map((name) => {
                  const field = getField(name)
                  return (
                    <Grid key={name} size={{ xs: 12, sm: field.size && field.size > 6 ? 12 : 6, md: field.size ?? 4 }}>
                      {renderField(field)}
                    </Grid>
                  )
                })}
              </Grid>
            </>
          )}

          {isReviewStep && (
            <>
              <Typography variant="h6">Проверьте данные</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Карточка будет создана со статусом «На проверке»
              </Typography>
              {STEPS.map((step, index) => (
                <Box key={step.title} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography variant="subtitle1">{step.title}</Typography>
                    <Button size="small" onClick={() => setActiveStep(index)}>
                      Изменить
                    </Button>
                  </Box>
                  <Grid container spacing={2}>
                    {step.fields
                      .filter((name) => !isEmptyValue(getValues(name)))
                      .map((name) => (
                        <Grid key={name} size={{ xs: 12, sm: 6, md: 3 }}>
                          <FieldView field={getField(name)} value={getValues(name)} />
                        </Grid>
                      ))}
                  </Grid>
                  <Divider sx={{ mt: 2.5 }} />
                </Box>
              ))}
              {renderField(CONSENT_FIELD)}
              {createCitizen.isError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Не удалось создать карточку
                </Alert>
              )}
            </>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              color="inherit"
              startIcon={<ArrowBackIcon />}
              disabled={activeStep === 0}
              onClick={() => setActiveStep(activeStep - 1)}
            >
              Назад
            </Button>
            {isReviewStep ? (
              <Button type="submit" variant="contained" startIcon={<CheckIcon />} loading={createCitizen.isPending}>
                Создать карточку
              </Button>
            ) : (
              <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={goNext}>
                Далее
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
