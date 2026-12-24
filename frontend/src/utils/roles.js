/** An account is for one thing: shopping, selling or running the store. The highest role decides. */
export const accountType = (user) => {
  if (!user) return null
  if (user.roles?.includes('ROLE_ADMIN')) return 'ADMIN'
  if (user.roles?.includes('ROLE_SELLER')) return 'SELLER'
  return 'CUSTOMER'
}

export const HOME = { CUSTOMER: '/', SELLER: '/seller', ADMIN: '/admin' }
export const LOGIN = { CUSTOMER: '/login', SELLER: '/seller/login', ADMIN: '/admin/login' }

/** The login page for the area being visited, or for the account that was signed in. */
export const loginPathFor = (pathname, user) => {
  if (/^\/admin(\/|$)/.test(pathname)) return LOGIN.ADMIN
  if (/^\/seller(\/|$)/.test(pathname)) return LOGIN.SELLER
  return LOGIN[accountType(user) || 'CUSTOMER']
}
