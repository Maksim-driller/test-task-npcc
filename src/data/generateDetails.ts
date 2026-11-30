import dayjs from 'dayjs'
import type { CitizenDetails, CitizenShort, FieldConfig, FieldValue, FieldValues, RelatedRow } from '../types/citizen'
import { ALL_FIELDS } from '../config/sections'
import { RELATED_TABLES } from '../config/relatedTables'
import * as o from '../config/options'
import { CAR_MODELS, EMPLOYERS, FATHER_NAMES, FEMALE_FIRST_NAMES, LAST_NAMES, MALE_FIRST_NAMES, POSITIONS, SPECIALTIES, STREETS } from './names'
import { makeFemaleLastName, makePhone, makeSnils } from './generateCitizens'
import { getAge } from '../utils/format'
import { Random } from './random'

const TODAY = dayjs().format('YYYY-MM-DD')

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

function translit(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((letter) => TRANSLIT[letter] ?? letter)
    .join('')
}

function randomPerson(random: Random): string {
  const isMale = random.bool()
  const lastName = random.pick(LAST_NAMES)
  const fatherName = random.pick(FATHER_NAMES)
  if (isMale) {
    return `${lastName} ${random.pick(MALE_FIRST_NAMES)} ${fatherName.male}`
  }
  return `${makeFemaleLastName(lastName)} ${random.pick(FEMALE_FIRST_NAMES)} ${fatherName.female}`
}

function randomAddress(random: Random): string {
  return `г. Пермь, ${random.pick(STREETS)}, д. ${random.int(1, 150)}, кв. ${random.int(1, 240)}`
}

function randomValue(field: FieldConfig, random: Random, fromDate: string): FieldValue {
  const options = field.options ?? []
  switch (field.type) {
    case 'select':
    case 'radio':
    case 'autocomplete':
      return random.pick(options)
    case 'multiselect':
    case 'tags':
      return random.pickSome(options, 3)
    case 'switch':
    case 'checkbox':
      return random.bool(0.4)
    case 'number':
      return random.int(field.min ?? 0, Math.min(field.max ?? 100, (field.min ?? 0) + 100))
    case 'date':
      return random.date(fromDate, TODAY)
    case 'rating':
      return random.int(1, field.max ?? 5)
    case 'slider':
      return random.int(field.min ?? 0, field.max ?? 10)
    case 'phone':
      return makePhone(random)
    case 'snils':
      return makeSnils(random)
    case 'email':
      return `user${random.digits(5)}@mail.ru`
    default:
      return null
  }
}

function buildFields(citizen: CitizenShort, random: Random): FieldValues {
  const age = getAge(citizen.birthDate)
  const isMale = citizen.gender === 'Мужской'
  const isAdult = age >= 18
  const adultDate = dayjs(citizen.birthDate).add(18, 'year').format('YYYY-MM-DD')
  const fromDate = isAdult ? adultDate : citizen.birthDate

  const fields: FieldValues = {}
  for (const field of ALL_FIELDS) {
    fields[field.name] = randomValue(field, random, fromDate)
  }

  const addressMatch = citizen.address.match(/г\. Пермь, (.+), д\. (\d+), кв\. (\d+)/)
  const nameChanged = !isMale && age > 20 && random.bool(0.5)
  const hasForeignPassport = isAdult && random.bool(0.3)
  const hasDriverLicense = isAdult && random.bool(0.5)
  const sameAsRegistration = random.bool(0.85)

  let disabilityGroup = 'Нет'
  if (citizen.socialCategory === 'Инвалид') {
    disabilityGroup = age < 18 ? 'Ребёнок-инвалид' : random.pick(['I группа', 'II группа', 'III группа'])
  }
  const hasDisability = disabilityGroup !== 'Нет'

  let pensionType = 'Нет'
  if (age >= 60) pensionType = 'По старости'
  else if (hasDisability && isAdult) pensionType = 'По инвалидности'
  const hasPension = pensionType !== 'Нет'

  let employmentStatus = 'Не работает'
  if (citizen.socialCategory === 'Ребёнок' || citizen.socialCategory === 'Студент') {
    employmentStatus = age >= 7 ? 'Учащийся' : 'Не работает'
  } else if (citizen.socialCategory === 'Пенсионер') {
    employmentStatus = random.bool(0.25) ? 'Работает' : 'Пенсионер'
  } else if (citizen.socialCategory === 'Безработный') {
    employmentStatus = 'Безработный'
  } else if (isAdult) {
    employmentStatus = random.pick(['Работает', 'Работает', 'Работает', 'Самозанятый', 'Индивидуальный предприниматель', 'Отпуск по уходу за ребёнком'])
  }
  const isWorking = ['Работает', 'Самозанятый', 'Индивидуальный предприниматель'].includes(employmentStatus)
  const isUnemployed = employmentStatus === 'Безработный'

  let educationLevel = 'Начальное общее'
  if (age >= 16) educationLevel = random.pick(o.EDUCATION_LEVELS.slice(2))
  else if (age >= 11) educationLevel = 'Основное общее'
  const hasProfessionalEducation = o.EDUCATION_LEVELS.indexOf(educationLevel) >= 3
  const isStudying = age >= 7 && age <= 23 && (citizen.socialCategory === 'Ребёнок' || citizen.socialCategory === 'Студент')

  const liableForMilitary = isMale && age >= 18 && age <= 60
  const familyIncome = random.int(8000, 80000)
  const hasCar = isAdult && random.bool(0.4)
  const hasLandPlot = isAdult && random.bool(0.25)
  const utilityDebt = isAdult && random.bool(0.15)
  const heightBase = age < 18 ? 50 + age * 7 : isMale ? 178 : 165

  Object.assign(fields, {
    lastName: citizen.lastName,
    firstName: citizen.firstName,
    middleName: citizen.middleName,
    gender: citizen.gender,
    birthDate: citizen.birthDate,
    birthPlace: random.pick(['г. Пермь', 'г. Пермь', 'г. Березники', 'г. Соликамск', 'г. Кунгур', 'г. Чайковский', 'г. Екатеринбург', 'г. Ижевск']),
    citizenship: random.bool(0.93) ? 'Российская Федерация' : random.pick(o.CITIZENSHIPS),
    maritalStatus: isAdult ? random.pick(o.MARITAL_STATUSES) : 'Холост / не замужем',
    snils: citizen.snils,
    inn: isAdult ? `59${random.digits(10)}` : null,
    status: citizen.status,
    language: random.bool(0.85) ? 'Русский' : random.pick(o.LANGUAGES),
    nameChanged,
    previousLastName: nameChanged ? makeFemaleLastName(random.pick(LAST_NAMES)) : null,
    personalDataConsent: random.bool(0.95),

    docType: age < 14 ? 'Свидетельство о рождении' : 'Паспорт гражданина РФ',
    docSeries: age < 14 ? 'IV-ВГ' : `57 ${random.digits(2)}`,
    docNumber: random.digits(6),
    docIssueDate: random.date(age < 14 ? citizen.birthDate : dayjs(citizen.birthDate).add(14, 'year').format('YYYY-MM-DD'), TODAY),
    docDivisionCode: age < 14 ? null : `590-0${random.digits(2)}`,
    docIssuedBy: age < 14 ? `Отдел ЗАГС ${citizen.district} района г. Перми` : `ГУ МВД России по Пермскому краю`,
    docValidUntil: age >= 14 && age < 45 ? dayjs(citizen.birthDate).add(age < 20 ? 20 : 45, 'year').format('YYYY-MM-DD') : null,
    hasForeignPassport,
    foreignPassportNumber: hasForeignPassport ? `7${random.digits(8)}` : null,
    foreignPassportValidUntil: hasForeignPassport ? random.date(TODAY, dayjs().add(10, 'year').format('YYYY-MM-DD')) : null,
    omsPolicy: random.digits(16),
    driverLicense: hasDriverLicense ? `59 ${random.digits(2)} ${random.digits(6)}` : null,
    driverCategories: hasDriverLicense ? random.pick([['B'], ['B'], ['A', 'B'], ['B', 'C'], ['B', 'C', 'CE']]) : [],
    birthCertificate: `${random.pick(['II', 'III', 'IV'])}-ВГ ${random.digits(6)}`,

    regRegion: 'Пермский край',
    regCity: 'г. Пермь',
    district: citizen.district,
    regStreet: addressMatch ? addressMatch[1] : random.pick(STREETS),
    regHouse: addressMatch ? addressMatch[2] : String(random.int(1, 150)),
    regBuilding: random.bool(0.2) ? String(random.int(1, 3)) : null,
    regApartment: addressMatch ? addressMatch[3] : String(random.int(1, 240)),
    regPostcode: `6140${random.digits(2)}`,
    regDate: random.date(citizen.birthDate, TODAY),
    sameAsRegistration,
    factAddress: sameAsRegistration ? null : randomAddress(random),
    area: random.int(18, 120),
    rooms: random.int(1, 4),
    residents: citizen.familySize,

    phone: citizen.phone,
    phoneAdditional: random.bool(0.3) ? makePhone(random) : null,
    homePhone: random.bool(0.3) ? `+7 (342) ${random.digits(3)}-${random.digits(2)}-${random.digits(2)}` : null,
    workPhone: isWorking && random.bool(0.4) ? `+7 (342) ${random.digits(3)}-${random.digits(2)}-${random.digits(2)}` : null,
    email: isAdult && random.bool(0.7) ? `${translit(citizen.lastName)}.${translit(citizen.firstName[0])}${random.digits(2)}@${random.pick(['mail.ru', 'yandex.ru', 'gmail.com'])}` : null,
    postalAddress: random.bool(0.1) ? randomAddress(random) : null,
    trustedPerson: random.bool(0.6) ? randomPerson(random) : null,

    socialCategory: citizen.socialCategory,
    hasBenefits: citizen.hasBenefits,
    benefitCategories: citizen.hasBenefits ? random.pickSome(o.BENEFIT_CATEGORIES, 2).slice(0, 2) : [],
    lowIncome: citizen.socialCategory === 'Малоимущий' || familyIncome < 16000,
    largeFamily: citizen.socialCategory === 'Многодетный родитель',
    disabilityGroup,
    disabilityDate: hasDisability ? random.date(citizen.birthDate, TODAY) : null,
    disabilityReason: hasDisability ? random.pick(o.DISABILITY_REASONS) : null,
    pensionType,
    pensionDate: hasPension ? random.date(dayjs(citizen.birthDate).add(Math.min(age, 60), 'year').format('YYYY-MM-DD'), TODAY) : null,
    pensionCertificate: hasPension ? random.digits(8) : null,
    pensionAmount: hasPension ? random.int(14000, 38000) : null,
    familyIncome,
    monthlyPayments: citizen.hasBenefits ? random.int(500, 15000) : 0,
    careNeeds: age > 75 ? random.pick(o.CARE_NEEDS) : 'Не нуждается',
    careLevel: age > 75 ? random.int(1, 5) : 0,

    employmentStatus,
    employer: isWorking ? random.pick(EMPLOYERS) : null,
    employerInn: isWorking ? `59${random.digits(8)}` : null,
    employerPhone: isWorking ? `+7 (342) ${random.digits(3)}-${random.digits(2)}-${random.digits(2)}` : null,
    position: isWorking ? random.pick(POSITIONS) : null,
    industry: isWorking ? random.pick(o.INDUSTRIES) : null,
    workSchedule: isWorking ? random.pick(o.WORK_SCHEDULES) : null,
    contractType: isWorking ? random.pick(o.CONTRACT_TYPES) : null,
    totalExperience: isAdult ? random.int(0, Math.max(age - 18, 0)) : 0,
    currentExperience: isWorking ? random.int(0, Math.min(15, Math.max(age - 18, 0))) : null,
    salary: isWorking ? random.int(25, 180) * 1000 : null,
    employmentCenter: isUnemployed,
    unemployedSince: isUnemployed ? random.date(dayjs().subtract(2, 'year').format('YYYY-MM-DD'), TODAY) : null,
    unemploymentBenefit: isUnemployed ? random.int(1800, 13000) : null,
    desiredPosition: isUnemployed ? random.pick(POSITIONS) : null,
    skills: isAdult ? random.pickSome(o.SKILLS, 3) : [],

    educationLevel,
    institution: hasProfessionalEducation ? random.pick(o.INSTITUTIONS) : null,
    specialty: hasProfessionalEducation ? random.pick(SPECIALTIES) : null,
    graduationYear: hasProfessionalEducation ? dayjs(citizen.birthDate).year() + random.int(20, 25) : null,
    diplomaNumber: hasProfessionalEducation ? `1059${random.digits(8)}` : null,
    academicDegree: hasProfessionalEducation && random.bool(0.05) ? 'Кандидат наук' : 'Нет',
    currentlyStudying: isStudying,
    studyForm: isStudying ? 'Очная' : null,
    studyCourse: citizen.socialCategory === 'Студент' ? random.int(1, 5) : null,
    foreignLanguages: age >= 10 ? random.pickSome(o.FOREIGN_LANGUAGES, 2) : [],

    therapist: `${random.pick(LAST_NAMES)} ${random.pick(MALE_FIRST_NAMES)[0]}. ${random.pick(MALE_FIRST_NAMES)[0]}.`,
    clinic: age < 18 ? 'Детская поликлиника № 6' : random.pick(o.CLINICS.slice(0, 5)),
    height: heightBase + random.int(-8, 8),
    weight: age < 18 ? 4 + age * 3 + random.int(0, 5) : random.int(50, 110),
    chronicDiseases: age > 45 ? random.pickSome(o.CHRONIC_DISEASES, 2) : [],
    allergies: random.pick(['Нет', 'Нет', 'Нет', 'Пенициллин', 'Пыльца растений', 'Цитрусовые']),
    rehabEquipment: hasDisability || age > 80 ? random.pickSome(o.REHAB_EQUIPMENT, 2) : [],
    healthNotes: null,

    militaryStatus: liableForMilitary ? random.pick(['Военнообязанный', 'В запасе', 'В запасе']) : 'Не военнообязанный',
    militaryRank: liableForMilitary ? random.pick(o.MILITARY_RANKS.slice(1, 5)) : 'Нет',
    fitnessCategory: liableForMilitary ? random.pick(o.FITNESS_CATEGORIES) : null,
    reserveCategory: liableForMilitary ? random.pick(o.RESERVE_CATEGORIES.slice(1)) : 'Нет',
    militaryId: liableForMilitary ? `АК ${random.digits(7)}` : null,
    militarySpecialty: liableForMilitary ? `${random.digits(3)}${random.pick(['182', '037', '101'])}А` : null,
    militaryOffice: liableForMilitary ? `${citizen.district} район` : null,
    combatVeteran: liableForMilitary && random.bool(0.04),

    hasCar,
    carsCount: hasCar ? random.int(1, 2) : 0,
    hasRealty: isAdult && random.bool(0.55),
    hasLandPlot,
    landArea: hasLandPlot ? random.int(4, 25) : null,
    bankAccount: isAdult ? `40817810${random.digits(12)}` : null,
    bankName: isAdult ? random.pick(o.BANKS) : null,
    hasLoans: isAdult && random.bool(0.35),
    utilityDebt,
    utilityDebtAmount: utilityDebt ? random.int(2, 90) * 1000 : null,

    caseNumber: `ЛД-${String(citizen.id).padStart(6, '0')}`,
    registeredAt: citizen.registeredAt,
    lastVerification: random.date(citizen.registeredAt, TODAY),
    tags: random.pickSome(o.CITIZEN_TAGS, 2).slice(0, 2),
    notes: null,
  })

  return fields
}

function randomText(column: string, random: Random): string {
  switch (column) {
    case 'employer':
    case 'organization':
    case 'provider':
      return random.pick(EMPLOYERS)
    case 'position':
      return random.pick(POSITIONS)
    case 'specialty':
      return random.pick(SPECIALTIES)
    case 'address':
      return randomAddress(random)
    case 'basis':
      return `Решение № ${random.int(100, 9999)}`
    case 'decision':
      return `Постановление № ${random.int(10, 999)}-П`
    case 'issuer':
      return random.pick(['ГУ МВД России по Пермскому краю', 'Отдел ЗАГС г. Перми', 'Бюро МСЭ № 5', 'Администрация г. Перми'])
    case 'period':
      return dayjs().subtract(random.int(0, 24), 'month').format('MM.YYYY')
    case 'model':
      return random.pick(CAR_MODELS)
    case 'plate':
      return `${random.pick(['А', 'В', 'Е', 'К', 'М', 'Н', 'О', 'Р', 'С', 'Т'])}${random.digits(3)}${random.pick(['АВ', 'КМ', 'ОР', 'ТС'])} 59`
    case 'cadastral':
      return `59:01:${random.digits(7)}:${random.int(1, 999)}`
    case 'account':
      return `40817810${random.digits(12)}`
    case 'unit':
      return `В/ч ${random.digits(5)}`
    case 'name':
      return random.pick(['Основы компьютерной грамотности', 'Финансовая грамотность', 'Бухгалтер 1С', 'Оператор котельной', 'Повар'])
    case 'section':
      return random.pick(['Основные сведения', 'Контакты', 'Адрес и жильё', 'Социальный статус', 'Документы'])
    case 'comment':
      return random.pick(['Без замечаний', 'Требуется повторный визит', 'Документы предоставлены', 'Уточнить сведения'])
    case 'value':
      return makePhone(random)
    default:
      return `${random.int(10, 99)}-${random.digits(6)}`
  }
}

function getFamilyRelations(age: number): string[] {
  if (age < 18) return ['Мать', 'Отец', 'Брат', 'Сестра']
  if (age < 55) return ['Сын', 'Дочь', 'Мать', 'Отец', 'Брат', 'Сестра']
  return ['Сын', 'Дочь', 'Внук', 'Внучка', 'Брат', 'Сестра']
}

function getRelativeAge(relation: string, age: number, random: Random): number {
  switch (relation) {
    case 'Сын':
    case 'Дочь':
      return Math.max(age - random.int(20, 35), 0)
    case 'Внук':
    case 'Внучка':
      return Math.max(age - random.int(45, 60), 0)
    case 'Мать':
    case 'Отец':
      return age + random.int(20, 35)
    default:
      return Math.max(age + random.int(-6, 6), 0)
  }
}

function buildFamily(citizen: CitizenShort, random: Random): RelatedRow[] {
  const rows: RelatedRow[] = []
  const age = getAge(citizen.birthDate)
  const isCitizenMale = citizen.gender === 'Мужской'
  const baseLastName = isCitizenMale ? citizen.lastName : citizen.lastName.slice(0, -1)
  const ownFatherName = FATHER_NAMES.find((item) => item.male === citizen.middleName || item.female === citizen.middleName)
  const childrenFatherName = isCitizenMale ? FATHER_NAMES.find((item) => item.name === citizen.firstName) : undefined
  const usedRelations: string[] = []

  for (let i = 1; i < citizen.familySize; i++) {
    let relation = random.pick(getFamilyRelations(age))
    if (i === 1 && age >= 20) relation = 'Супруг(а)'
    if (i === 1 && age < 18) relation = 'Мать'
    if (i === 2 && age < 18) relation = 'Отец'
    if (['Супруг(а)', 'Мать', 'Отец'].includes(relation) && usedRelations.includes(relation)) {
      relation = random.pick(['Брат', 'Сестра'])
    }
    usedRelations.push(relation)

    const isMale = ['Сын', 'Отец', 'Брат', 'Внук'].includes(relation) || (relation === 'Супруг(а)' && !isCitizenMale)
    let fatherName = random.pick(FATHER_NAMES)
    if ((relation === 'Брат' || relation === 'Сестра') && ownFatherName) fatherName = ownFatherName
    if ((relation === 'Сын' || relation === 'Дочь') && childrenFatherName) fatherName = childrenFatherName

    let firstName = isMale ? random.pick(MALE_FIRST_NAMES) : random.pick(FEMALE_FIRST_NAMES)
    if (relation === 'Отец' && ownFatherName) firstName = ownFatherName.name

    const lastName = isMale ? baseLastName : makeFemaleLastName(baseLastName)
    const relativeAge = getRelativeAge(relation, age, random)

    rows.push({
      id: `family-${citizen.id}-${i}`,
      relation,
      fullName: `${lastName} ${firstName} ${isMale ? fatherName.male : fatherName.female}`,
      birthDate: dayjs().subtract(relativeAge, 'year').subtract(random.int(0, 364), 'day').format('YYYY-MM-DD'),
      snils: makeSnils(random),
      livesTogether: relativeAge < 18 || random.bool(0.75),
      dependent: relativeAge < 18 || relativeAge > 75,
    })
  }
  return rows
}

function buildAppeals(citizen: CitizenShort, random: Random): RelatedRow[] {
  const rows: RelatedRow[] = []
  for (let i = 0; i < citizen.appealsCount; i++) {
    const isLast = i === 0
    const date = isLast && citizen.lastAppealDate ? citizen.lastAppealDate : random.date(dayjs(citizen.registeredAt).format('YYYY-MM-DD'), citizen.lastAppealDate ?? TODAY)
    let status = random.pick(['Решено', 'Решено', 'Отказано'])
    if (isLast && citizen.lastAppealStatus) status = citizen.lastAppealStatus
    else if (i < citizen.openAppeals) status = random.pick(o.OPEN_APPEAL_STATUSES)

    rows.push({
      id: `appeal-${citizen.id}-${i}`,
      number: `ОБР-${dayjs(date).year()}-${random.digits(5)}`,
      date,
      topic: isLast && citizen.lastAppealTopic ? citizen.lastAppealTopic : random.pick(o.APPEAL_TOPICS),
      channel: random.pick(o.APPEAL_CHANNELS),
      status,
      executor: random.pick(o.SPECIALISTS),
      deadline: dayjs(date).add(30, 'day').format('YYYY-MM-DD'),
    })
  }
  return rows.sort((a, b) => String(b.date).localeCompare(String(a.date)))
}

function getRowCount(tableId: string, fields: FieldValues, random: Random, maxRows: number): number {
  switch (tableId) {
    case 'militaryService':
      return fields.militaryStatus === 'Не военнообязанный' ? 0 : random.int(0, 1)
    case 'disability':
      return fields.disabilityGroup === 'Нет' ? 0 : random.int(1, maxRows)
    case 'vehicles':
      return Number(fields.carsCount) || 0
    case 'benefits':
      return (fields.benefitCategories as string[]).length
    case 'housingQueue':
      return fields.housingQueue ? 1 : 0
    case 'history':
      return random.int(2, maxRows)
    default:
      return random.int(0, maxRows)
  }
}

function buildRows(citizen: CitizenShort, tableId: string, fields: FieldValues, random: Random): RelatedRow[] {
  const table = RELATED_TABLES.find((item) => item.id === tableId)
  if (!table) return []

  const fromDate = dayjs(citizen.birthDate).add(16, 'year').format('YYYY-MM-DD')
  const startDate = fromDate < TODAY ? fromDate : citizen.birthDate
  const count = getRowCount(tableId, fields, random, table.maxRows)
  const rows: RelatedRow[] = []

  for (let i = 0; i < count; i++) {
    const row: RelatedRow = { id: `${tableId}-${citizen.id}-${i}` }
    for (const column of table.columns) {
      if (column.type === 'text') {
        row[column.name] = randomText(column.name, random)
      } else {
        row[column.name] = randomValue(column, random, startDate)
      }
    }
    if (typeof row.dateFrom === 'string' && typeof row.dateTo === 'string' && row.dateTo < row.dateFrom) {
      const temp = row.dateFrom
      row.dateFrom = row.dateTo
      row.dateTo = temp
    }
    if (tableId === 'benefits') {
      row.benefit = (fields.benefitCategories as string[])[i]
    }
    rows.push(row)
  }

  if (table.columns.some((column) => column.name === 'date')) {
    rows.sort((a, b) => String(b.date).localeCompare(String(a.date)))
  }
  return rows
}

export function generateDetails(citizen: CitizenShort): CitizenDetails {
  const random = new Random(citizen.id * 104729 + 7)
  const fields = buildFields(citizen, random)
  const related: Record<string, RelatedRow[]> = {}

  for (const table of RELATED_TABLES) {
    if (table.id === 'family') {
      related.family = buildFamily(citizen, random)
    } else if (table.id === 'appeals') {
      related.appeals = buildAppeals(citizen, random)
    } else {
      related[table.id] = buildRows(citizen, table.id, fields, random)
    }
  }

  return { id: citizen.id, fields, related }
}
