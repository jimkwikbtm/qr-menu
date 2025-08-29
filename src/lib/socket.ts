import { Server } from 'socket.io';

interface OrderUpdateData {
  orderId: string;
  status: string;
  branchId: string;
  tableNumber?: number;
  orderNumber: string;
}

interface OrderItemUpdateData {
  orderItemId: string;
  orderId: string;
  chefId?: string;
  notes?: string;
}

interface NewOrderData {
  orderId: string;
  orderNumber: string;
  branchId: string;
  tableNumber?: number;
  customerName: string;
  status: string;
  total: number;
}

export const setupSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Handle room joining for branch-specific updates
    socket.on('join-branch', (branchId: string) => {
      socket.join(`branch-${branchId}`);
      console.log(`Client ${socket.id} joined branch ${branchId}`);
    });

    // Handle room leaving
    socket.on('leave-branch', (branchId: string) => {
      socket.leave(`branch-${branchId}`);
      console.log(`Client ${socket.id} left branch ${branchId}`);
    });

    // Handle role-specific room joining
    socket.on('join-role', (role: string, branchId: string) => {
      socket.join(`role-${role}-${branchId}`);
      console.log(`Client ${socket.id} joined role ${role} for branch ${branchId}`);
    });

    // Handle order status updates
    socket.on('order-update', (data: OrderUpdateData) => {
      // Broadcast to all staff in the branch
      io.to(`branch-${data.branchId}`).emit('order-updated', data);
      
      // Send specific notifications based on status
      if (data.status === 'PREPARING') {
        io.to(`role-CHEF-${data.branchId}`).emit('new-cooking-order', data);
      } else if (data.status === 'READY') {
        io.to(`role-WAITER-${data.branchId}`).emit('order-ready', data);
      }
    });

    // Handle new orders
    socket.on('new-order', (data: NewOrderData) => {
      // Broadcast to all staff in the branch
      io.to(`branch-${data.branchId}`).emit('order-created', data);
      
      // Notify kitchen staff
      io.to(`role-CHEF-${data.branchId}`).emit('new-kitchen-order', data);
      
      // Notify waiters
      io.to(`role-WAITER-${data.branchId}`).emit('new-waiter-order', data);
    });

    // Handle order item updates
    socket.on('order-item-update', (data: OrderItemUpdateData) => {
      io.to(`branch-${data.branchId}`).emit('order-item-updated', data);
    });

    // Handle messages (legacy support)
    socket.on('message', (msg: { text: string; senderId: string }) => {
      // Echo: broadcast message only the client who send the message
      socket.emit('message', {
        text: `Echo: ${msg.text}`,
        senderId: 'system',
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('message', {
      text: 'Welcome to Restaurant Management System!',
      senderId: 'system',
      timestamp: new Date().toISOString(),
    });
  });
};

// Helper functions to emit events from API routes
export const emitOrderUpdate = (io: Server, data: OrderUpdateData) => {
  io.emit('order-update', data);
};

export const emitNewOrder = (io: Server, data: NewOrderData) => {
  io.emit('new-order', data);
};

export const emitOrderItemUpdate = (io: Server, data: OrderItemUpdateData) => {
  io.emit('order-item-update', data);
};