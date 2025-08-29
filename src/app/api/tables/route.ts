import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireBranchManager } from '@/lib/auth'
import QRCode from 'qrcode'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireBranchManager(user)

    const { searchParams } = new URL(request.url)
    const branchId = searchParams.get('branchId')

    if (!branchId) {
      return NextResponse.json(
        { error: 'Branch ID is required' },
        { status: 400 }
      )
    }

    // Check if user has access to this branch
    if (user?.role === 'BRANCH_MANAGER') {
      const hasAccess = await db.staffBranch.findFirst({
        where: {
          userId: user!.id,
          branchId
        }
      })

      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    } else if (user?.role === 'RESTAURANT_OWNER') {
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

    const tables = await db.table.findMany({
      where: { branchId },
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            orders: {
              where: {
                status: {
                  in: ['PENDING', 'CONFIRMED', 'PREPARING']
                }
              }
            }
          }
        }
      },
      orderBy: { number: 'asc' }
    })

    return NextResponse.json(tables)
  } catch (error) {
    console.error('Get tables error:', error)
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
    requireBranchManager(user)

    const { branchId, number, capacity } = await request.json()

    if (!branchId || !number || !capacity) {
      return NextResponse.json(
        { error: 'Branch ID, table number, and capacity are required' },
        { status: 400 }
      )
    }

    // Check if user has access to this branch
    if (user?.role === 'BRANCH_MANAGER') {
      const hasAccess = await db.staffBranch.findFirst({
        where: {
          userId: user!.id,
          branchId
        }
      })

      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    } else if (user?.role === 'RESTAURANT_OWNER') {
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

    // Check if table number already exists for this branch
    const existingTable = await db.table.findFirst({
      where: {
        branchId,
        number
      }
    })

    if (existingTable) {
      return NextResponse.json(
        { error: 'Table number already exists for this branch' },
        { status: 409 }
      )
    }

    // Generate unique QR code
    const qrCodeData = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/menu/${branchId}-${number}-${Date.now()}`
    const qrCode = await QRCode.toDataURL(qrCodeData)

    // Create table
    const table = await db.table.create({
      data: {
        branchId,
        number,
        capacity,
        qrCode
      },
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Table created successfully',
      table
    })
  } catch (error) {
    console.error('Create table error:', error)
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