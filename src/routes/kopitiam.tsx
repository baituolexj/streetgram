import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/kopitiam')({
  beforeLoad: () => { throw redirect({ to: '/', statusCode: 302 }) },
})
