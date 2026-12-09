import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import {
  EMAIL_DOMAIN_REGEX,
  NAME_REGEX,
  PASSWORD_STRENGTH_REGEX,
  PHONE_10_DIGITS_REGEX,
} from '~/schemas/auth'
import { MEXICAN_STATE_CODES } from '~/schemas/checkout'
import type { CardBrand } from '~/types/shop'

const STREET_REGEX = /^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñÜü\s.,#/-]+$/
const CITY_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.,-]+$/
const NUMBER_ALPHANUM_REGEX = /^[A-Za-z0-9\s/-]+$/
const POSTAL_CODE_REGEX = /^\d{5}$/

export function detectCardBrand(rawDigits: string): CardBrand {
  const digits = rawDigits.replace(/\D+/g, '')
  if (/^4/.test(digits)) return 'visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'mastercard'
  if (/^3[47]/.test(digits)) return 'amex'
  if (/^(506|636)/.test(digits)) return 'carnet'
  return 'other'
}

export function formatCardNumberDisplay(rawDigits: string): string {
  const digits = rawDigits.replace(/\D+/g, '').slice(0, 16)
  if (!digits) return '••••  ••••  ••••  ••••'

  const brand = detectCardBrand(digits)
  if (brand === 'amex') {
    const p1 = digits.slice(0, 4)
    const p2 = digits.slice(4, 10)
    const p3 = digits.slice(10, 15)
    return [p1, p2, p3].filter(Boolean).join(' ')
  }

  return digits.replace(/(.{4})/g, '$1 ').trim()
}

export function passesLuhnCheck(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D+/g, '')
  if (digits.length < 13 || digits.length > 19) return false

  let sum = 0
  let shouldDouble = false

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number.parseInt(digits.charAt(i), 10)
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

export const profileSchema = toTypedSchema(
  yup.object({
    name: yup
      .string()
      .trim()
      .required('Tu nombre completo es requerido.')
      .min(2, 'Ingresa al menos 2 caracteres.')
      .max(150, 'Máximo 150 caracteres.')
      .matches(NAME_REGEX, 'El nombre solo puede contener letras y espacios.'),
    email: yup
      .string()
      .trim()
      .required('El correo electrónico es requerido.')
      .email('Ingresa un correo electrónico válido.')
      .matches(EMAIL_DOMAIN_REGEX, 'Ingresa un correo electrónico con dominio válido.')
      .max(150, 'Máximo 150 caracteres.'),
    phone: yup
      .string()
      .trim()
      .transform((val) => (val === '' ? undefined : val))
      .nullable()
      .optional()
      .test(
        'profile-phone-10-digits',
        'El teléfono debe tener exactamente 10 dígitos numéricos.',
        (val) => !val || PHONE_10_DIGITS_REGEX.test(val)
      ),
  })
)

export const changePasswordSchema = toTypedSchema(
  yup.object({
    current_password: yup
      .string()
      .required('Ingresa tu contraseña actual.'),
    password: yup
      .string()
      .required('Ingresa tu nueva contraseña.')
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(64, 'Máximo 64 caracteres.')
      .matches(
        PASSWORD_STRENGTH_REGEX,
        'Debe incluir al menos una letra y un número.'
      ),
    password_confirmation: yup
      .string()
      .required('Confirma tu nueva contraseña.')
      .oneOf([yup.ref('password')], 'Las contraseñas nuevas no coinciden.'),
  })
)

export const addressFormSchema = toTypedSchema(
  yup.object({
    label: yup
      .string()
      .trim()
      .max(80, 'Máximo 80 caracteres.')
      .nullable()
      .optional(),
    recipient_name: yup
      .string()
      .trim()
      .required('Ingresa el nombre de quien recibe.')
      .min(2, 'Ingresa el nombre completo.')
      .max(150, 'Máximo 150 caracteres.')
      .matches(NAME_REGEX, 'El nombre solo puede contener letras y espacios.'),
    recipient_phone: yup
      .string()
      .trim()
      .required('El teléfono de entrega es requerido.')
      .matches(
        PHONE_10_DIGITS_REGEX,
        'Ingresa un teléfono válido de 10 dígitos (solo números).'
      ),
    postal_code: yup
      .string()
      .trim()
      .required('El código postal es requerido.')
      .matches(
        POSTAL_CODE_REGEX,
        'El código postal debe tener exactamente 5 dígitos numéricos.'
      ),
    state_code: yup
      .string()
      .trim()
      .required('Selecciona un estado.')
      .oneOf(MEXICAN_STATE_CODES, 'Selecciona un estado válido.'),
    city: yup
      .string()
      .trim()
      .required('La ciudad o municipio es requerido.')
      .min(2, 'Ingresa la ciudad o municipio.')
      .max(100, 'Máximo 100 caracteres.')
      .matches(CITY_REGEX, 'Ingresa una ciudad o municipio válido (solo letras).'),
    neighborhood: yup
      .string()
      .trim()
      .required('La colonia es requerida.')
      .min(2, 'Ingresa la colonia.')
      .max(120, 'Máximo 120 caracteres.'),
    street: yup
      .string()
      .trim()
      .required('La calle es requerida.')
      .min(3, 'Ingresa la calle.')
      .max(150, 'Máximo 150 caracteres.')
      .matches(STREET_REGEX, 'Ingresa una calle válida.'),
    ext_number: yup
      .string()
      .trim()
      .required('El número exterior es requerido.')
      .max(30, 'Máximo 30 caracteres.')
      .matches(NUMBER_ALPHANUM_REGEX, 'Ingresa un número exterior válido (ej. 124 o S/N).'),
    int_number: yup
      .string()
      .trim()
      .transform((val) => (val === '' ? undefined : val))
      .nullable()
      .optional()
      .max(30, 'Máximo 30 caracteres.')
      .test(
        'addr-int-number-format',
        'Ingresa un número interior válido.',
        (val) => !val || NUMBER_ALPHANUM_REGEX.test(val)
      ),
    delivery_references: yup
      .string()
      .trim()
      .max(255, 'Máximo 255 caracteres.')
      .nullable()
      .optional(),
  })
)

export const paymentCardFormSchema = toTypedSchema(
  yup.object({
    cardholder_name: yup
      .string()
      .trim()
      .required('Ingresa el nombre como aparece en la tarjeta.')
      .min(3, 'Ingresa el nombre completo del titular.')
      .max(80, 'Máximo 80 caracteres.')
      .matches(NAME_REGEX, 'El nombre del titular solo puede contener letras y espacios.'),
    card_number: yup
      .string()
      .trim()
      .required('El número de tarjeta es requerido.')
      .matches(/^\d{15,16}$/, 'Ingresa un número de tarjeta válido de 15 o 16 dígitos.')
      .test(
        'card-luhn',
        'El número de tarjeta no es válido (verifica los dígitos).',
        (val) => !val || passesLuhnCheck(val)
      ),
    exp_month: yup
      .string()
      .trim()
      .required('El mes es requerido.')
      .matches(/^(0[1-9]|1[0-2])$/, 'Usa formato MM entre 01 y 12.'),
    exp_year: yup
      .string()
      .trim()
      .required('El año es requerido.')
      .matches(/^(\d{2}|\d{4})$/, 'Usa 2 o 4 dígitos (ej. 28 o 2028).')
      .test(
        'card-not-expired',
        'La tarjeta está expirada o el año es inválido.',
        function (val) {
          if (!val) return false
          const normalizedYear = val.length === 2 ? Number.parseInt(`20${val}`, 10) : Number.parseInt(val, 10)
          const now = new Date()
          const currentYear = now.getFullYear()
          const currentMonth = now.getMonth() + 1

          if (normalizedYear < currentYear || normalizedYear > currentYear + 20) {
            return false
          }

          const rawMonth = this.parent.exp_month
          if (rawMonth && /^(0[1-9]|1[0-2])$/.test(rawMonth)) {
            const month = Number.parseInt(rawMonth, 10)
            if (normalizedYear === currentYear && month < currentMonth) {
              return false
            }
          }

          return true
        }
      ),
    cvv: yup
      .string()
      .trim()
      .required('El CVV es requerido.')
      .matches(/^\d{3,4}$/, 'El código de seguridad debe tener 3 o 4 dígitos.'),
  })
)
