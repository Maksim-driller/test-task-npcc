import dayjs from 'dayjs'
import type { CitizenShort } from '../types/citizen'
import { APPEAL_STATUSES, APPEAL_TOPICS, DISTRICTS, OPEN_APPEAL_STATUSES, SOCIAL_CATEGORIES } from '../config/options'
import { FATHER_NAMES, FEMALE_FIRST_NAMES, LAST_NAMES, MALE_FIRST_NAMES, STREETS } from './names'
import { Random } from './random'
import { getAge } from '../utils/format'

export const TOTAL_CITIZENS = 100_000

const TODAY = dayjs().format('YYYY-MM-DD')
const CURRENT_YEAR = dayjs().year()
const NINETY_DAYS_AGO = dayjs().subtract(90, 'day').format('YYYY-MM-DD')
const TWO_YEARS_AGO = dayjs().subtract(2, 'year').format('YYYY-MM-DD')

export function makeFemaleLastName(lastName: string): string {
  return lastName + 'а'
}

export function makeSnils(random: Random): string {
  const d = random.digits(11)
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6, 9)} ${d.slice(9)}`
}

export function makePhone(random: Random): string {
  const d = random.digits(9)
  return `+7 (9${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(7)}`
}

function makeBirthDate(random: Random): string {
  const roll = random.next()
  let age: number
  if (roll < 0.18) {
    age = random.int(0, 17)
  } else if (roll < 0.72) {
    age = random.int(18, 59)
  } else {
    age = random.int(60, 95)
  }
  const year = CURRENT_YEAR - age
  const birthday = new Date(Date.UTC(year, 0, 1) + random.int(0, 364) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  return birthday > TODAY ? `${year - 1}${birthday.slice(4)}` : birthday
}

function makeSocialCategory(random: Random, age: number): string {
  if (age < 18) {
    return 'Ребёнок'
  }
  if (age >= 60) {
    return random.bool(0.85) ? 'Пенсионер' : random.pick(['Инвалид', 'Малоимущий'])
  }
  if (age < 24 && random.bool(0.5)) {
    return 'Студент'
  }
  if (random.bool(0.6)) {
    return 'Трудоспособный'
  }
  return random.pick(SOCIAL_CATEGORIES.filter((c) => c !== 'Ребёнок' && c !== 'Пенсионер' && c !== 'Студент'))
}

function makeStatus(random: Random): string {
  const roll = random.next()
  if (roll < 0.85) return 'Активен'
  if (roll < 0.9) return 'На проверке'
  if (roll < 0.96) return 'В архиве'
  return 'Выбыл'
}

export function generateCitizen(id: number): CitizenShort {
  const random = new Random(id * 7919 + 13)
  const isMale = random.bool()
  const lastName = random.pick(LAST_NAMES)
  const fatherName = random.pick(FATHER_NAMES)
  const birthDate = makeBirthDate(random)
  const age = getAge(birthDate)
  const district = random.pick(DISTRICTS)
  const street = random.pick(STREETS)
  const socialCategory = makeSocialCategory(random, age)

  const appealsCount = random.bool(0.35) ? 0 : random.int(1, 8)
  let lastAppealDate: string | null = null
  let lastAppealTopic: string | null = null
  let lastAppealStatus: string | null = null
  let openAppeals = 0

  if (appealsCount > 0) {
    lastAppealDate = random.date(TWO_YEARS_AGO, TODAY)
    lastAppealTopic = random.pick(APPEAL_TOPICS)
    const isRecent = lastAppealDate >= NINETY_DAYS_AGO
    lastAppealStatus = isRecent && random.bool(0.7) ? random.pick(OPEN_APPEAL_STATUSES) : random.pick(APPEAL_STATUSES.slice(3))
    if (OPEN_APPEAL_STATUSES.includes(lastAppealStatus)) {
      openAppeals = Math.min(appealsCount, random.int(1, 2))
    }
  }

  return {
    id,
    lastName: isMale ? lastName : makeFemaleLastName(lastName),
    firstName: isMale ? random.pick(MALE_FIRST_NAMES) : random.pick(FEMALE_FIRST_NAMES),
    middleName: isMale ? fatherName.male : fatherName.female,
    gender: isMale ? 'Мужской' : 'Женский',
    birthDate,
    snils: makeSnils(random),
    phone: makePhone(random),
    district,
    address: `г. Пермь, ${street}, д. ${random.int(1, 150)}, кв. ${random.int(1, 240)}`,
    socialCategory,
    status: makeStatus(random),
    hasBenefits: socialCategory !== 'Трудоспособный' && random.bool(0.7),
    familySize: random.int(1, 6),
    registeredAt: random.date('2014-01-01', TODAY),
    appealsCount,
    openAppeals,
    lastAppealTopic,
    lastAppealStatus,
    lastAppealDate,
  }
}

export function generateCitizens(count: number): CitizenShort[] {
  const result: CitizenShort[] = []
  for (let id = 1; id <= count; id++) {
    result.push(generateCitizen(id))
  }
  return result
}
