import { z } from 'zod';
import { router, publicProcedure, protectedProcedure, adminProcedure } from '../_core/trpc';
import { createPaymentIntent, getPaymentIntent } from '../services/stripe';
import { getDb } from '../db';
import { orders, orderItems } from '../../drizzle/schema';
import { eq, desc } from 'drizzle-orm';
import { sendOrderConfirmationEmail, sendAdminOrderNotification, sendShippingConfirmationEmail, sendOrderStatusUpdateEmail } from '../services/emailSimple';

export const ordersRouter = router({
  // Create payment intent for checkout
  createPaymentIntent: protectedProcedure
    .input(z.object({
      amount: z.number().positive(),
      currency: z.string().default('USD'),
      items: z.array(z.object({
        productId: z.string(),
        productName: z.string(),
        quantity: z.number().positive(),
        price: z.number().positive(),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const paymentIntent = await createPaymentIntent(
        input.amount,
        input.currency,
        {
          userId: ctx.user.id.toString(),
          itemCount: input.items.length.toString(),
        }
      );

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    }),

  // Create order after successful payment
  createOrder: protectedProcedure
    .input(z.object({
      paymentIntentId: z.string(),
      items: z.array(z.object({
        productId: z.string(),
        productName: z.string(),
        quantity: z.number().positive(),
        price: z.number().positive(),
      })),
      shippingAddress: z.object({
        fullName: z.string(),
        addressLine1: z.string(),
        addressLine2: z.string().optional(),
        city: z.string(),
        state: z.string(),
        postalCode: z.string(),
        country: z.string(),
      }),
      billingAddress: z.object({
        fullName: z.string(),
        addressLine1: z.string(),
        addressLine2: z.string().optional(),
        city: z.string(),
        state: z.string(),
        postalCode: z.string(),
        country: z.string(),
      }),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      
      // Verify payment was successful
      const paymentIntent = await getPaymentIntent(input.paymentIntentId);
      
      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Payment has not been completed');
      }

      const totalAmount = input.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      // Create order
      const [order] = await db.insert(orders).values({
        userId: ctx.user.id,
        status: 'processing',
        totalAmount,
        currency: 'USD',
        paymentIntentId: input.paymentIntentId,
        paymentStatus: 'paid',
        shippingAddress: JSON.stringify(input.shippingAddress),
        billingAddress: JSON.stringify(input.billingAddress),
      }).returning();

      // Create order items
      await db.insert(orderItems).values(
        input.items.map(item => ({
          orderId: order.id,
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          price: item.price,
        }))
      );

      // Send order confirmation email to customer
      const subtotal = totalAmount;
      const shipping = 0; // Free shipping for now
      const tax = totalAmount * 0.1; // 10% tax estimate
      const total = subtotal + shipping + tax;

      await sendOrderConfirmationEmail({
        orderNumber: order.id,
        customerName: input.shippingAddress.fullName,
        customerEmail: ctx.user.email || '',
        items: input.items.map(item => ({
          name: item.productName,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        shipping,
        tax,
        total,
        shippingAddress: {
          address: input.shippingAddress.addressLine1,
          city: input.shippingAddress.city,
          state: input.shippingAddress.state,
          zip: input.shippingAddress.postalCode,
          country: input.shippingAddress.country,
        },
        paymentMethod: 'Credit Card',
      });

      // Send order notification to admin
      await sendAdminOrderNotification({
        orderNumber: order.id,
        customerName: input.shippingAddress.fullName,
        customerEmail: ctx.user.email || '',
        items: input.items.map(item => ({
          name: item.productName,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        shipping,
        tax,
        total,
        shippingAddress: {
          address: input.shippingAddress.addressLine1,
          city: input.shippingAddress.city,
          state: input.shippingAddress.state,
          zip: input.shippingAddress.postalCode,
          country: input.shippingAddress.country,
        },
        paymentMethod: 'Credit Card',
      });

      return order;
    }),

  // Get user's orders
  getMyOrders: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      const userOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, ctx.user.id))
        .orderBy(desc(orders.createdAt));

      return userOrders;
    }),

  // Get order details with items
  getOrderDetails: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.orderId));

      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, input.orderId));

      return {
        ...order,
        items,
      };
    }),

  // Admin: Get all orders
  getAllOrders: adminProcedure
    .input(z.object({
      status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).optional(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      let query = db.select().from(orders).orderBy(desc(orders.createdAt)).limit(input.limit).offset(input.offset);

      if (input.status) {
        query = query.where(eq(orders.status, input.status)) as any;
      }

      return await query;
    }),

  // Admin: Update order status
  updateOrderStatus: adminProcedure
    .input(z.object({
      orderId: z.string(),
      status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded']),
      trackingNumber: z.string().optional(),
      carrier: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      
      // Get order details before update
      const [order] = await db.select().from(orders).where(eq(orders.id, input.orderId));
      if (!order) throw new Error('Order not found');

      // Get user details
      const [user] = await db.select().from({ users: await import('../../drizzle/schema').then(m => m.users) }).where(eq((await import('../../drizzle/schema').then(m => m.users)).id, order.userId));
      
      // Get order items
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, input.orderId));

      // Update order status
      const [updated] = await db
        .update(orders)
        .set({ status: input.status, updatedAt: new Date() })
        .where(eq(orders.id, input.orderId))
        .returning();

      // Send appropriate email based on status
      if (user && user.email) {
        const statusMessages: Record<string, string> = {
          pending: 'Your order is pending and will be processed soon.',
          processing: 'Your order is being processed and will ship soon.',
          shipped: 'Your order has been shipped and is on its way!',
          delivered: 'Your order has been delivered. We hope you enjoy your purchase!',
          completed: 'Your order has been completed. Thank you for your purchase!',
          cancelled: 'Your order has been cancelled. If you have questions, please contact support.',
          refunded: 'Your order has been refunded. The amount will be returned to your payment method.',
        };

        if (input.status === 'shipped' && input.trackingNumber) {
          // Send shipping confirmation with tracking
          await sendShippingConfirmationEmail({
            orderNumber: order.orderNumber,
            customerName: user.name || 'Customer',
            customerEmail: user.email,
            trackingNumber: input.trackingNumber,
            carrier: input.carrier,
            items: items.map(item => ({
              name: item.productName,
              quantity: item.quantity,
            })),
          });
        } else {
          // Send general status update
          await sendOrderStatusUpdateEmail({
            orderNumber: order.orderNumber,
            customerName: user.name || 'Customer',
            customerEmail: user.email,
            oldStatus: order.status,
            newStatus: input.status,
            statusMessage: statusMessages[input.status] || 'Your order status has been updated.',
          });
        }
      }

      return updated;
    }),
});

