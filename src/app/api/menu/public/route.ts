import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const qrCode = searchParams.get('qrCode')
    const branchId = searchParams.get('branchId')

    if (!qrCode && !branchId) {
      return NextResponse.json(
        { error: 'QR code or branch ID is required' },
        { status: 400 }
      )
    }

    let targetBranchId = branchId

    // If QR code is provided, find the table and get the branch
    if (qrCode) {
      const table = await db.table.findUnique({
        where: { qrCode },
        include: {
          branch: {
            include: {
              chain: {
                select: {
                  name: true,
                  description: true,
                  logo: true
                }
              }
            }
          }
        }
      })

      if (!table) {
        return NextResponse.json(
          { error: 'Invalid QR code' },
          { status: 404 }
        )
      }

      if (!table.isActive) {
        return NextResponse.json(
          { error: 'This table is not active' },
          { status: 400 }
        )
      }

      targetBranchId = table.branchId
    }

    // Get branch details
    const branch = await db.branch.findUnique({
      where: { id: targetBranchId },
      include: {
        chain: {
          select: {
            name: true,
            description: true,
            logo: true
          }
        }
      }
    })

    if (!branch) {
      return NextResponse.json(
        { error: 'Branch not found' },
        { status: 404 }
      )
    }

    if (!branch.isActive) {
      return NextResponse.json(
        { error: 'Branch is not active' },
        { status: 400 }
      )
    }

    // Get menu categories with items
    const menuCategories = await db.menuCategory.findMany({
      where: { 
        branchId: targetBranchId,
        isActive: true 
      },
      include: {
        items: {
          where: { 
            status: 'AVAILABLE' 
          },
          orderBy: { displayOrder: 'asc' }
        }
      },
      orderBy: { displayOrder: 'asc' }
    })

    // Format the response
    const restaurantInfo = {
      name: branch.chain.name || branch.name,
      description: branch.chain.description || branch.description,
      logo: branch.chain.logo || branch.logo,
      address: branch.address,
      phone: branch.phone,
      openingTime: branch.openingTime,
      closingTime: branch.closingTime
    }

    const menuItems = menuCategories.flatMap(category =>
      category.items.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        status: item.status,
        isVeg: item.isVeg,
        isSpicy: item.isSpicy,
        category: {
          id: category.id,
          name: category.name
        }
      }))
    )

    const categories = menuCategories.map(category => category.name)

    return NextResponse.json({
      restaurantInfo,
      menuItems,
      categories,
      branchId: targetBranchId
    })

  } catch (error) {
    console.error('Get public menu error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}