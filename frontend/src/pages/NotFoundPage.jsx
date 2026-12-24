import React from 'react'
import { FiHome } from 'react-icons/fi'
import { Button } from '../components/ui'

const NotFoundPage = () => (
  <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
    <p className="font-display text-8xl font-extrabold text-brand-200 sm:text-9xl" aria-hidden="true">404</p>
    <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Page not found</h1>
    <p className="mb-8 mt-2 max-w-md text-ink-500">The page you're looking for doesn't exist or has been moved.</p>
    <Button to="/" icon={<FiHome />}>Back to home</Button>
  </div>
)

export default NotFoundPage
