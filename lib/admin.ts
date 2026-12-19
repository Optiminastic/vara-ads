import { prisma } from '@/lib/prisma'

/**
 * Whether the user has the Varaads admin role, read fresh from the database.
 * This only decides what the UI shows; the backend checks the role again on
 * every admin request (AdminCtx), so the page can never grant access itself.
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } })
  return user?.role === 'admin'
}
