/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return regex.test(email)
}

/**
 * Validate phone number (10 digits)
 */
export const isValidPhone = (phone) => {
  const regex = /^[6-9]\d{9}$/
  return regex.test(phone)
}

/**
 * Validate pincode (6 digits)
 */
export const isValidPincode = (pincode) => {
  const regex = /^[1-9][0-9]{5}$/
  return regex.test(pincode)
}

/**
 * Validate password strength
 * Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
 */
export const isStrongPassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  return regex.test(password)
}

/**
 * Validate required field
 */
export const isRequired = (value) => {
  if (typeof value === 'string') return value.trim().length > 0
  return value !== null && value !== undefined
}

/**
 * Validate min length
 */
export const minLength = (value, min) => {
  return value?.length >= min
}

/**
 * Validate max length
 */
export const maxLength = (value, max) => {
  return value?.length <= max
}

/**
 * Validate number range
 */
export const isInRange = (value, min, max) => {
  const num = Number(value)
  return !isNaN(num) && num >= min && num <= max
}

/**
 * Validate URL
 */
export const isValidUrl = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * Validate image file
 */
export const isValidImageFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  return file && allowedTypes.includes(file.type)
}

/**
 * Validate file size (in bytes)
 */
export const isValidFileSize = (file, maxSize = 10 * 1024 * 1024) => {
  return file && file.size <= maxSize
}

/**
 * Validate Indian GST number
 */
export const isValidGST = (gst) => {
  const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  return regex.test(gst)
}

/**
 * Validate PAN number
 */
export const isValidPAN = (pan) => {
  const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
  return regex.test(pan)
}

/**
 * Validate credit card number (Luhn algorithm)
 */
export const isValidCreditCard = (cardNumber) => {
  const digits = cardNumber.replace(/\D/g, '')
  let sum = 0
  let isEven = false
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i])
    if (isEven) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

/**
 * Validate UPI ID
 */
export const isValidUpiId = (upiId) => {
  const regex = /^[\w.-]+@[\w]+$/
  return regex.test(upiId)
}

/**
 * Form validation helper
 */
export const validateForm = (values, rules) => {
  const errors = {}
  
  Object.keys(rules).forEach((field) => {
    const value = values[field]
    const fieldRules = rules[field]
    
    if (fieldRules.required && !isRequired(value)) {
      errors[field] = fieldRules.requiredMessage || 'This field is required'
    } else if (value) {
      if (fieldRules.email && !isValidEmail(value)) {
        errors[field] = 'Please enter a valid email'
      }
      if (fieldRules.phone && !isValidPhone(value)) {
        errors[field] = 'Please enter a valid 10-digit phone number'
      }
      if (fieldRules.minLength && !minLength(value, fieldRules.minLength)) {
        errors[field] = `Minimum ${fieldRules.minLength} characters required`
      }
      if (fieldRules.maxLength && !maxLength(value, fieldRules.maxLength)) {
        errors[field] = `Maximum ${fieldRules.maxLength} characters allowed`
      }
      if (fieldRules.match && value !== values[fieldRules.match]) {
        errors[field] = fieldRules.matchMessage || 'Values do not match'
      }
      if (fieldRules.custom && !fieldRules.custom(value)) {
        errors[field] = fieldRules.customMessage || 'Invalid value'
      }
    }
  })
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}