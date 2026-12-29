import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'

export const EMAIL_DOMAIN_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.-]+$/
export const PHONE_10_DIGITS_REGEX = /^\d{10}$/
export const PASSWORD_STRENGTH_REGEX = /^(?=.*[A-Za-z])(?=.*\d).+$/

export const loginSchema = toTypedSchema(
  yup.object({
    email: yup
      .string()
      .trim()
      .required('El correo electrónico es requerido.')
      .email('Ingresa un correo electrónico válido.')
      .matches(EMAIL_DOMAIN_REGEX, 'Ingresa un correo electrónico con dominio válido.')
      .max(150, 'Máximo 150 caracteres.'),
    password: yup
      .string()
      .required('La contraseña es requerida.')
      .min(8, 'La contraseña debe contener al menos 8 caracteres.')
      .max(64, 'Máximo 64 caracteres.'),
  })
)

export const registerSchema = toTypedSchema(
  yup.object({
    name: yup
      .string()
      .trim()
      .required('El nombre completo es requerido.')
      .min(2, 'El nombre debe tener al menos 2 caracteres.')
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
        'phone-10-digits',
        'El teléfono debe tener exactamente 10 dígitos (solo números).',
        (val) => !val || PHONE_10_DIGITS_REGEX.test(val)
      ),
    password: yup
      .string()
      .required('La contraseña es requerida.')
      .min(8, 'La contraseña debe contener al menos 8 caracteres.')
      .max(64, 'Máximo 64 caracteres.')
      .matches(
        PASSWORD_STRENGTH_REGEX,
        'La contraseña debe incluir al menos una letra y un número.'
      ),
    password_confirmation: yup
      .string()
      .required('Confirma tu contraseña.')
      .oneOf([yup.ref('password')], 'Las contraseñas no coinciden.'),
  })
)

export const convertGuestOrderSchema = toTypedSchema(
  yup.object({
    password: yup
      .string()
      .required('La contraseña es requerida.')
      .min(8, 'La contraseña debe contener al menos 8 caracteres.')
      .max(64, 'Máximo 64 caracteres.')
      .matches(
        PASSWORD_STRENGTH_REGEX,
        'La contraseña debe incluir al menos una letra y un número.'
      ),
    password_confirmation: yup
      .string()
      .required('Confirma tu contraseña.')
      .oneOf([yup.ref('password')], 'Las contraseñas no coinciden.'),
  })
)

export const forgotPasswordSchema = toTypedSchema(
  yup.object({
    email: yup
      .string()
      .trim()
      .required('El correo electrónico es requerido.')
      .email('Ingresa un correo electrónico válido.')
      .matches(EMAIL_DOMAIN_REGEX, 'Ingresa un correo electrónico con dominio válido.')
      .max(150, 'Máximo 150 caracteres.'),
  })
)

export const resetPasswordSchema = toTypedSchema(
  yup.object({
    password: yup
      .string()
      .required('La nueva contraseña es requerida.')
      .min(8, 'La contraseña debe contener al menos 8 caracteres.')
      .max(64, 'Máximo 64 caracteres.')
      .matches(
        PASSWORD_STRENGTH_REGEX,
        'La contraseña debe incluir al menos una letra y un número.'
      ),
    password_confirmation: yup
      .string()
      .required('Confirma tu nueva contraseña.')
      .oneOf([yup.ref('password')], 'Las contraseñas no coinciden.'),
  })
)
