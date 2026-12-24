import React, { useState } from 'react'

/** Keeps digits only, up to `max`. A pasted +91 or leading 0 is dropped so the real number isn't cut short. */
const cleanDigits = (value, max) => {
  const local = max === 10 ? value.trim().replace(/^\+91/, '') : value
  let digits = local.replace(/\D/g, '')
  if (max === 10 && digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (max === 10 && digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits.slice(0, max)
}

/** Text box for a fixed number of digits: phone (10) or pincode (6). onChange gets the cleaned value. */
const DigitsInput = ({ length, message, value, onChange, icon, className = 'input', ...props }) => {
  const [touched, setTouched] = useState(false)
  const invalid = touched && !props.disabled && value.length > 0 && value.length !== length
  return (
    <span className="block">
      <span className="relative block">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true">{icon}</span>}
        <input type="text" inputMode="numeric" pattern={`[0-9]{${length}}`} title={message} value={value} aria-invalid={invalid || undefined}
          onChange={(e) => onChange(cleanDigits(e.target.value, length))} onBlur={() => setTouched(true)}
          className={`${className} ${icon ? 'pl-11' : ''} ${invalid ? '!border-red-500' : ''}`} {...props} />
      </span>
      {invalid && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-700">{message}</span>}
    </span>
  )
}

export const PhoneInput = (props) => <DigitsInput length={10} message="Enter a valid 10-digit mobile number" autoComplete="tel-national" {...props} />
export const PincodeInput = (props) => <DigitsInput length={6} message="Enter a valid 6-digit pincode" autoComplete="postal-code" {...props} />
