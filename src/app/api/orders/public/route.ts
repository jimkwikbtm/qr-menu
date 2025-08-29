import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const {
      qrCode,
      customerName,
      customerPhone,
      items,
      notes,
      total
    } = await request.json()

    if (!qrCode || !customerName || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find the table by QR code
    const table = await db.table.findUnique({
      where: { qrCode },
      include: {
        branch: true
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

    if (!table.branch.isActive) {
      return NextResponse.json(
        { error: 'Branch is not active' },
        { status: 400 }
      )
    }

    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    // Calculate subtotal and apply tax (assuming 10% tax)
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    const tax = subtotal * 0.1
    const finalTotal = subtotal + tax

    // Create the order
    const order = await db.order.create({
      data: {
        orderNumber,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        tax,
        discount: 0,
        total: finalTotal,
        notes,
        customerName,
        customerPhone,
        branchId: table.branchId,
        tableId: table.id,
        items: {
          create: items.map((item: any) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
            notes: item.notes || ''
          }))
        }
      },
      include: {
        branch: {
          select: {
            name: true,
            address: true
          }
        },
        table: {
          select: {
            number: true,
            capacity: true
          }
        },
        items: {
          include: {
            item: {
              select: {
                name: true,
                description: true
              }
            }
          }
        }
      }
    })

    // TODO: Emit real-time event via Socket.IO for kitchen/staff notification
    // This would notify kitchen staff and waiters about the new order

    return NextResponse.json({
      message: 'Order placed successfully',
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: order.total,
        customerName: order.customerName,
        branchName: order.branch.name,
        tableNumber: order.table.number,
        estimatedTime: '15-20 minutes' // This could be calculated based on items
      }
    })

  } catch (error) {
    console.error('Create public order error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}