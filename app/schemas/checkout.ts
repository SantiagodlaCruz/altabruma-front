import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import {
  EMAIL_DOMAIN_REGEX,
  NAME_REGEX,
  PHONE_10_DIGITS_REGEX,
} from '~/schemas/auth'

export const MEXICAN_STATES = [
  { code: 'AGS', name: 'Aguascalientes' },
  { code: 'BC', name: 'Baja California' },
  { code: 'BCS', name: 'Baja California Sur' },
  { code: 'CAMP', name: 'Campeche' },
  { code: 'CHIS', name: 'Chiapas' },
  { code: 'CHIH', name: 'Chihuahua' },
  { code: 'CDMX', name: 'Ciudad de México' },
  { code: 'COAH', name: 'Coahuila' },
  { code: 'COL', name: 'Colima' },
  { code: 'DGO', name: 'Durango' },
  { code: 'GTO', name: 'Guanajuato' },
  { code: 'GRO', name: 'Guerrero' },
  { code: 'HGO', name: 'Hidalgo' },
  { code: 'JAL', name: 'Jalisco' },
  { code: 'MEX', name: 'Estado de México' },
  { code: 'MICH', name: 'Michoacán' },
  { code: 'MOR', name: 'Morelos' },
  { code: 'NAY', name: 'Nayarit' },
  { code: 'NL', name: 'Nuevo León' },
  { code: 'OAX', name: 'Oaxaca' },
  { code: 'PUE', name: 'Puebla' },
  { code: 'QRO', name: 'Querétaro' },
  { code: 'QROO', name: 'Quintana Roo' },
  { code: 'SLP', name: 'San Luis Potosí' },
  { code: 'SIN', name: 'Sinaloa' },
  { code: 'SON', name: 'Sonora' },
  { code: 'TAB', name: 'Tabasco' },
  { code: 'TAMPS', name: 'Tamaulipas' },
  { code: 'TLAX', name: 'Tlaxcala' },
  { code: 'VER', name: 'Veracruz' },
  { code: 'YUC', name: 'Yucatán' },
  { code: 'ZAC', name: 'Zacatecas' },
] as const

export const MEXICAN_STATE_CODES = MEXICAN_STATES.map((s) => s.code)

const STREET_REGEX = /^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñÜü\s.,#/-]+$/
const CITY_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.,-]+$/
const NUMBER_ALPHANUM_REGEX = /^[A-Za-z0-9\s/-]+$/
const POSTAL_CODE_REGEX = /^\d{5}$/
const COUPON_REGEX = /^[A-Za-z0-9_-]+$/

export function createCheckoutSchema(isGuest: boolean) {
  return toTypedSchema(
    yup.object({
      guest_name: isGuest
        ? yup
            .string()
            .trim()
            .required('Tu nombre es requerido.')
            .min(2, 'Ingresa tu nombre completo.')
            .max(150, 'Máximo 150 caracteres.')
            .matches(NAME_REGEX, 'El nombre solo puede contener letras y espacios.')
        : yup.string().trim().nullable().optional(),
      guest_email: isGuest
        ? yup
            .string()
            .trim()
            .required('Tu correo electrónico es requerido.')
            .email('Ingresa un correo electrónico válido.')
            .matches(EMAIL_DOMAIN_REGEX, 'Ingresa un correo electrónico con dominio válido.')
            .max(150, 'Máximo 150 caracteres.')
        : yup.string().trim().nullable().optional(),
      guest_phone: isGuest
        ? yup
            .string()
            .trim()
            .required('Tu teléfono es requerido.')
            .matches(
              PHONE_10_DIGITS_REGEX,
              'Ingresa un teléfono válido de 10 dígitos (solo números).'
            )
        : yup.string().trim().nullable().optional(),
      shipping_address: yup.object({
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
            'Ingresa un teléfono de entrega válido de 10 dígitos (solo números).'
          ),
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
            'int-number-format',
            'Ingresa un número interior válido.',
            (val) => !val || NUMBER_ALPHANUM_REGEX.test(val)
          ),
        neighborhood: yup
          .string()
          .trim()
          .required('La colonia es requerida.')
          .min(2, 'Ingresa la colonia.')
          .max(120, 'Máximo 120 caracteres.'),
        postal_code: yup
          .string()
          .trim()
          .required('El código postal es requerido.')
          .matches(
            POSTAL_CODE_REGEX,
            'El código postal debe tener exactamente 5 dígitos numéricos.'
          ),
        city: yup
          .string()
          .trim()
          .required('La ciudad o municipio es requerido.')
          .min(2, 'Ingresa la ciudad o municipio.')
          .max(100, 'Máximo 100 caracteres.')
          .matches(CITY_REGEX, 'Ingresa una ciudad o municipio válido (solo letras).'),
        state_code: yup
          .string()
          .trim()
          .required('Selecciona un estado.')
          .oneOf(MEXICAN_STATE_CODES, 'Selecciona un estado válido.'),
        delivery_references: yup
          .string()
          .trim()
          .max(255, 'Máximo 255 caracteres.')
          .nullable()
          .optional(),
      }),
      customer_notes: yup
        .string()
        .trim()
        .max(500, 'Máximo 500 caracteres.')
        .nullable()
        .optional(),
    })
  )
}

export const couponSchema = toTypedSchema(
  yup.object({
    code: yup
      .string()
      .trim()
      .required('Ingresa un código de cupón.')
      .min(3, 'El cupón debe tener al menos 3 caracteres.')
      .max(50, 'Máximo 50 caracteres.')
      .matches(COUPON_REGEX, 'El cupón solo puede contener letras, números y guiones.'),
  })
)
