import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireRestaurantOwner } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireRestaurantOwner(user)

    const { searchParams } = new URL(request.url)
    const branchId = searchParams.get('branchId')

    let staff
    if (branchId) {
      // Check if user has access to this branch
      if (user?.role === 'RESTAURANT_OWNER') {
        const restaurantChain = await db.restaurantChain.findUnique({
          where: { ownerId: user!.id }
        })
        
        if (!restaurantChain) {
          return NextResponse.json([])
        }

        const branch = await db.branch.findFirst({
          where: { 
            id: branchId,
            chainId: restaurantChain.id 
          }
        })

        if (!branch) {
          return NextResponse.json(
            { error: 'Branch not found or access denied' },
            { status: 403 }
          )
        }
      }

      staff = await db.staffBranch.findMany({
        where: { branchId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              role: true,
              isActive: true,
              createdAt: true
            }
          },
          branch: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { joinedAt: 'desc' }
      })
    } else {
      // Get all staff for restaurant owner
      if (user?.role === 'RESTAURANT_OWNER') {
        const restaurantChain = await db.restaurantChain.findUnique({
          where: { ownerId: user!.id },
          include: {
            branches: true
          }
        })
        
        if (!restaurantChain) {
          return NextResponse.json([])
        }

        const branchIds = restaurantChain.branches.map(b => b.id)
        
        staff = await db.staffBranch.findMany({
          where: { branchId: { in: branchIds } },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true
              }
            },
            branch: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { joinedAt: 'desc' }
        })
      } else {
        // Developers can see all staff
        staff = await db.staffBranch.findMany({
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true
              }
            },
            branch: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { joinedAt: 'desc' }
        })
      }
    }

    return NextResponse.json(staff)
  } catch (error) {
    console.error('Get staff error:', error)
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireRestaurantOwner(user)

    const { name, email, password, phone, role, branchId } = await request.json()

    if (!name || !email || !password || !role || !branchId) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Check if user has access to this branch
    if (user?.role === 'RESTAURANT_OWNER') {
      const restaurantChain = await db.restaurantChain.findUnique({
        where: { ownerId: user!.id }
      })
      
      if (!restaurantChain) {
        return NextResponse.json(
          { error: 'Restaurant chain not found' },
          { status: 404 }
        )
      }

      const branch = await db.branch.findFirst({
        where: { 
          id: branchId,
          chainId: restaurantChain.id 
        }
      })

      if (!branch) {
        return NextResponse.json(
          { error: 'Branch not found or access denied' },
          { status: 403 }
        )
      }
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role
      }
    })

    // Add staff to branch
    const staffBranch = await db.staffBranch.create({
      data: {
        userId: newUser.id,
        branchId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
            createdAt: true
          }
        },
        branch: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Staff member created successfully',
      staff: staffBranch
    })
  } catch (error) {
    console.error('Create staff error:', error)
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}