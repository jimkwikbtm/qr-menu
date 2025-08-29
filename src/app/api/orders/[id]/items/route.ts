import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireStaff } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireStaff(user)

    const { id } = request.params
    const { chefId, status, notes } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'Order item ID is required' },
        { status: 400 }
      )
    }

    // Find the order item first to check access
    const orderItem = await db.orderItem.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            branch: true
          }
        }
      }
    })

    if (!orderItem) {
      return NextResponse.json(
        { error: 'Order item not found' },
        { status: 404 }
      )
    }

    // Check if user has access to this branch
    if (user?.role !== 'DEVELOPER') {
      const hasAccess = await db.staffBranch.findFirst({
        where: {
          userId: user!.id,
          branchId: orderItem.order.branchId
        }
      })

      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    // Update the order item
    const updateData: any = {}
    if (chefId) updateData.chefId = chefId
    if (notes !== undefined) updateData.notes = notes

    const updatedOrderItem = await db.orderItem.update({
      where: { id },
      data: updateData,
      include: {
        order: {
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
                number: true
              }
            }
          }
        },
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