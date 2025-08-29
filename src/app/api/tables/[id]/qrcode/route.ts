import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, requireBranchManager } from '@/lib/auth'
import QRCode from 'qrcode'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    requireBranchManager(user)

    const { id } = request.params

    // Find the table
    const table = await db.table.findUnique({
      where: { id },
      include: {
        branch: true
      }
    })

    if (!table) {
      return NextResponse.json(
        { error: 'Table not found' },
        { status: 404 }
      )
    }

    // Check if user has access to this branch
    if (user?.role === 'BRANCH_MANAGER') {
      const hasAccess = await db.staffBranch.findFirst({
        where: {
          userId: user!.id,
          branchId: table.branchId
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
      
      if (!restaurantChain || table.branch.chainId !== restaurantChain.id) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }
    }

    // Generate new QR code
    const qrCodeData = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/menu/${table.branchId}-${table.number}-${Date.now()}`
    const qrCode = await QRCode.toDataURL(qrCodeData)

    // Update table with new QR code
    const updatedTable = await db.table.update({
      where: { id },
      data: { qrCode },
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
      message: 'QR code regenerated successfully',
      table: updatedTable
    })

  } catch (error) {
    console.error('Generate QR code error:', error)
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