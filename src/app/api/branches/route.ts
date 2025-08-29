import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireRestaurantOwner } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireRestaurantOwner(user)

    const { searchParams } = new URL(request.url)
    const chainId = searchParams.get('chainId')

    let branches
    if (user?.role === 'RESTAURANT_OWNER') {
      // Restaurant owners can only see their own branches
      const restaurantChain = await db.restaurantChain.findUnique({
        where: { ownerId: user!.id }
      })
      
      if (!restaurantChain) {
        return NextResponse.json([])
      }

      branches = await db.branch.findMany({
        where: { chainId: restaurantChain.id },
        include: {
          chain: true,
          manager: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          },
          staffBranches: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true
                }
              }
            }
          },
          tables: {
            select: {
              id: true,
              number: true,
              capacity: true,
              isActive: true
            }
          },
          menuCategories: {
            include: {
              items: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  status: true
                }
              }
            }
          },
          _count: {
            select: {
              orders: true,
              staffBranches: true,
              tables: true,
              menuCategories: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    } else {
      // Developers can see all branches
      branches = await db.branch.findMany({
        include: {
          chain: true,
          manager: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          },
          staffBranches: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true
                }
              }
            }
          },
          tables: true,
          menuCategories: {
            include: {
              items: true
            }
          },
          _count: {
            select: {
              orders: true,
              staffBranches: true,
              tables: true,
              menuCategories: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    }

    return NextResponse.json(branches)
  } catch (error) {
    console.error('Get branches error:', error)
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

    const { name, description, address, phone, email, openingTime, closingTime } = await request.json()

    if (!name || !address) {
      return NextResponse.json(
        { error: 'Name and address are required' },
        { status: 400 }
      )
    }

    // Get restaurant chain for restaurant owner
    let chainId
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
      chainId = restaurantChain.id
    } else {
      // For developers, chainId should be provided
      const body = await request.json()
      chainId = body.chainId
      if (!chainId) {
        return NextResponse.json(
          { error: 'Chain ID is required' },
          { status: 400 }
        )
      }
    }

    const branch = await db.branch.create({
      data: {
        name,
        description,
        address,
        phone,
        email,
        openingTime,
        closingTime,
        chainId
      },
      include: {
        chain: true,
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Branch created successfully',
      branch
    })
  } catch (error) {
    console.error('Create branch error:', error)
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