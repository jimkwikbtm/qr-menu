import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireRestaurantOwner } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireRestaurantOwner(user)

    const { searchParams } = new URL(request.url)
    const branchId = searchParams.get('branchId')
    const categoryId = searchParams.get('categoryId')

    if (!branchId) {
      return NextResponse.json(
        { error: 'Branch ID is required' },
        { status: 400 }
      )
    }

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

    let menuItems
    if (categoryId) {
      menuItems = await db.menuItem.findMany({
        where: { 
          categoryId,
          category: { branchId }
        },
        include: {
          category: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { displayOrder: 'asc' }
      })
    } else {
      menuItems = await db.menuItem.findMany({
        where: {
          category: { branchId }
        },
        include: {
          category: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { displayOrder: 'asc' }
      })
    }

    return NextResponse.json(menuItems)
  } catch (error) {
    console.error('Get menu items error:', error)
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

    const { name, description, price, categoryId, image, isVeg, isSpicy, displayOrder } = await request.json()

    if (!name || !price || !categoryId) {
      return NextResponse.json(
        { error: 'Name, price, and category ID are required' },
        { status: 400 }
      )
    }

    // Check if user has access to this category's branch
    const category = await db.menuCategory.findUnique({
      where: { id: categoryId },
      include: {
        branch: {
          include: {
            chain: true
          }
        }
      }
    })

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      )
    }

    if (user?.role === 'RESTAURANT_OWNER') {
      const restaurantChain = await db.restaurantChain.findUnique({
        where: { ownerId: user!.id }
      })
      
      if (!restaurantChain || category.branch.chainId !== restaurantChain.id) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    const menuItem = await db.menuItem.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        categoryId,
        image,
        isVeg: isVeg || false,
        isSpicy: isSpicy || false,
        displayOrder: displayOrder || 0
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Menu item created successfully',
      menuItem
    })
  } catch (error) {
    console.error('Create menu item error:', error)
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