import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { UserRole } from '@prisma/client'

export interface AuthUser {
  id: string
  email: string
  name?: string
  role: UserRole
  phone?: string
  avatar?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export async function getCurrentUser(request: NextRequest): Promise<AuthUser | null> {
  try {
    // In a real app, you would extract and verify JWT token from cookies/headers
    // For now, we'll use a simple approach with a header token
    
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    
    // For demo purposes, we'll use the token as user ID
    // In production, you would verify the JWT token
    const user = await db.user.findUnique({
      where: { id: token },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!user || !user.isActive) {
      return null
    }

    return user
  } catch (error) {
    console.error('Auth error:', error)
    return null
  }
}

export function requireRole(user: AuthUser | null, requiredRoles: UserRole[]): AuthUser {
  if (!user) {
    throw new Error('Authentication required')
  }

  if (!requiredRoles.includes(user.role)) {
    throw new Error('Insufficient permissions')
  }

  return user
}

export function requireAnyRole(user: AuthUser | null, roles: UserRole[]): AuthUser {
  return requireRole(user, roles)
}

export function requireDeveloper(user: AuthUser | null): AuthUser {
  return requireRole(user, [UserRole.DEVELOPER])
}

export function requireRestaurantOwner(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER])
}

export function requireManager(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER, UserRole.MANAGER])
}

export function requireBranchManager(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER, UserRole.MANAGER, UserRole.BRANCH_MANAGER])
}

export function requireChef(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER, UserRole.MANAGER, UserRole.BRANCH_MANAGER, UserRole.CHEF])
}

export function requireWaiter(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER, UserRole.MANAGER, UserRole.BRANCH_MANAGER, UserRole.WAITER])
}

export function requireStaff(user: AuthUser | null): AuthUser {
  return requireAnyRole(user, [UserRole.DEVELOPER, UserRole.RESTAURANT_OWNER, UserRole.MANAGER, UserRole.BRANCH_MANAGER, UserRole.CHEF, UserRole.WAITER, UserRole.STAFF])
}