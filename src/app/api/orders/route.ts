import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireStaff } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireStaff(user)

    const { searchParams } = new URL(request.url)
    const branchId = searchParams.get('branchId')
    const status = searchParams.get('status')
    const tableId = searchParams.get('tableId')

    if (!branchId) {
      return NextResponse.json(
        { error: 'Branch ID is required' },
        { status: 400 }
      )
    }

    // Check if user has access to this branch
    if (user?.role !== 'DEVELOPER') {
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
    }

    const whereClause: any = { branchId }
    if (status) {
      whereClause.status = status
    }
    if (tableId) {
      whereClause.tableId = tableId
    }

    const orders = await db.order.findMany({
      where: whereClause,
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        },
        table: {
          select: {
            id: true,
            number: true,
            capacity: true
          }
        },
        waiter: {
          select: {
            id: true,
            name: true
          }
        },
        items: {
          include: {
            item: {
              select: {
                id: true,
                name: true,
                price: true
              }
            },
            chef: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Get orders error:', error)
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

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireStaff(user)

    const { id, status, paymentStatus, waiterId, notes } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    // Find the order first to check access
    const order = await db.order.findUnique({
      where: { id },
      include: {
        branch: true
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Check if user has access to this branch
    if (user?.role !== 'DEVELOPER') {
      const hasAccess = await db.staffBranch.findFirst({
        where: {
          userId: user!.id,
          branchId: order.branchId
        }
      })

      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    // Update the order
    const updateData: any = {}
    if (status) updateData.status = status
    if (paymentStatus) updateData.paymentStatus = paymentStatus
    if (waiterId) updateData.waiterId = waiterId
    if (notes !== undefined) updateData.notes = notes

    const updatedOrder = await db.order.update({
      where: { id },
      data: updateData,
      include: {
        branch: {
          select: {
            id: true,
            name: true
          }
        },
        table: {
          select: {
            id: true,
            number: true,
            capacity: true
          }
        },
        waiter: {
          select: {
            id: true,
            name: true
          }
        },
        items: {
          include: {
            item: {
              select: {
                id: true,
                name: true,
                price: true
              }
            },
            chef: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    })

    // TODO: Emit real-time event via Socket.IO for order status update
    // This would notify relevant staff about the order status change

    return NextResponse.json({
      message: 'Order updated successfully',
      order: updatedOrder
    })

  } catch (error) {
    console.error('Update order error:', error)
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