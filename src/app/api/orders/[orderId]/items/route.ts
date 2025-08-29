import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireStaff } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireStaff(user)

    const { orderId } = request.params
    const { orderItemId, chefId, notes } = await request.json()

    if (!orderItemId) {
      return NextResponse.json(
        { error: 'Order item ID is required' },
        { status: 400 }
      )
    }

    // Check if user has access to this order
    const order = await db.order.findUnique({
      where: { id: orderId },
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

    // Verify user has access to this order's branch
    if (user?.role === 'STAFF' || user?.role === 'WAITER') {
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
    } else if (user?.role === 'BRANCH_MANAGER' || user?.role === 'CHEF') {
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
    } else if (user?.role === 'RESTAURANT_OWNER') {
      const restaurantChain = await db.restaurantChain.findUnique({
        where: { ownerId: user!.id }
      })
      
      if (!restaurantChain || order.branch.chainId !== restaurantChain.id) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    // Update order item
    const updateData: any = {}
    if (chefId !== undefined) updateData.chefId = chefId
    if (notes !== undefined) updateData.notes = notes

    const updatedOrderItem = await db.orderItem.update({
      where: { id: orderItemId },
      data: updateData,
      include: {
        item: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true
          }
        },
        chef: {
          select: {
            id: true,
            name: true
          }
        },
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            table: {
              select: {
                number: true
              }
            }
          }
        }
      }
    })

    // TODO: Emit real-time event via Socket.IO for order item update
    // This would notify kitchen staff and waiters about the order item update

    return NextResponse.json({
      message: 'Order item updated successfully',
      orderItem: updatedOrderItem
    })

  } catch (error) {
    console.error('Update order item error:', error)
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