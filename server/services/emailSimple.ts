import { ENV } from '../_core/env';

/**
 * Simplified email service that logs emails to console in development
 * and can be easily extended to use a real email service in production
 * 
 * To enable real email sending, integrate with:
 * - Resend (resend.com) - Recommended, modern API
 * - SendGrid (sendgrid.com) - Popular choice
 * - AWS SES (aws.amazon.com/ses) - Cost-effective
 * - Postmark (postmarkapp.com) - Transactional emails
 */

interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  paymentMethod: string;
}

interface WelcomeEmailData {
  customerName: string;
  customerEmail: string;
}

interface ShippingEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: string;
  items: Array<{
    name: string;
    quantity: number;
  }>;
}

interface OrderStatusEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  oldStatus: string;
  newStatus: string;
  statusMessage: string;
}

/**
 * Send email (logs to console in development)
 */
export async function sendEmail(data: EmailData): Promise<boolean> {
  try {
    // In development, log email to console
    console.log('\n========== EMAIL ==========');
    console.log('To:', data.to);
    console.log('Subject:', data.subject);
    console.log('===========================\n');
    
    // TODO: In production, integrate with real email service
    // Example with Resend:
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: `${ENV.appTitle} <onboarding@resend.dev>`,
    //   to: data.to,
    //   subject: data.subject,
    //   html: data.html,
    // });
    
    return true;
  } catch (error) {
    console.error('[Email] Failed to send email:', error);
    return false;
  }
}

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(data: OrderEmailData): Promise<boolean> {
  const html = generateOrderConfirmationHTML(data);
  return sendEmail({
    to: data.customerEmail,
    subject: `Order Confirmation #${data.orderNumber} - Thank You! 🎉`,
    html,
  });
}

/**
 * Send order notification to admin
 */
export async function sendAdminOrderNotification(data: OrderEmailData): Promise<boolean> {
  const html = generateAdminOrderNotificationHTML(data);
  return sendEmail({
    to: process.env.ADMIN_EMAIL || 'admin@cortex41.com',
    subject: `New Order #${data.orderNumber} - ${data.customerName}`,
    html,
  });
}

/**
 * Send welcome email to new customer
 */
export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
  const html = generateWelcomeEmailHTML(data);
  return sendEmail({
    to: data.customerEmail,
    subject: `Welcome to ${ENV.appTitle}! 🎉`,
    html,
  });
}

/**
 * Send shipping confirmation email
 */
export async function sendShippingConfirmationEmail(data: ShippingEmailData): Promise<boolean> {
  const html = generateShippingConfirmationHTML(data);
  return sendEmail({
    to: data.customerEmail,
    subject: `Your Order #${data.orderNumber} Has Shipped! 📦`,
    html,
  });
}

/**
 * Send order status update email
 */
export async function sendOrderStatusUpdateEmail(data: OrderStatusEmailData): Promise<boolean> {
  const html = generateOrderStatusUpdateHTML(data);
  return sendEmail({
    to: data.customerEmail,
    subject: `Order #${data.orderNumber} Status Update`,
    html,
  });
}

// HTML Email Templates

function generateOrderConfirmationHTML(data: OrderEmailData): string {
  const itemsHTML = data.items.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${item.price.toFixed(2)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${(item.quantity * item.price).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f3f4f6; padding: 40px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); padding: 40px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Thank You for Your Order!</h1>
          <p style="margin: 10px 0 0 0; color: #ffffff;">Order #${data.orderNumber}</p>
        </div>
        <div style="padding: 40px;">
          <p>Hi ${data.customerName},</p>
          <p>We've received your order and it's being processed.</p>
          <h2>Order Summary</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f9fafb;">
                <th style="padding: 12px; text-align: left;">Product</th>
                <th style="padding: 12px; text-align: center;">Qty</th>
                <th style="padding: 12px; text-align: right;">Price</th>
                <th style="padding: 12px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsHTML}</tbody>
          </table>
          <div style="margin-top: 20px; text-align: right;">
            <p>Subtotal: $${data.subtotal.toFixed(2)}</p>
            <p>Shipping: $${data.shipping.toFixed(2)}</p>
            <p>Tax: $${data.tax.toFixed(2)}</p>
            <p style="font-size: 18px; font-weight: bold;">Total: $${data.total.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

function generateAdminOrderNotificationHTML(data: OrderEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif;">
      <h1>New Order #${data.orderNumber}</h1>
      <p><strong>Customer:</strong> ${data.customerName}</p>
      <p><strong>Email:</strong> ${data.customerEmail}</p>
      <p><strong>Total:</strong> $${data.total.toFixed(2)}</p>
      <p><strong>Items:</strong> ${data.items.length}</p>
    </body>
    </html>
  `;
}

function generateWelcomeEmailHTML(data: WelcomeEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f3f4f6; padding: 40px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; padding: 40px;">
        <h1 style="color: #8b5cf6;">Welcome to ${ENV.appTitle}!</h1>
        <p>Hi ${data.customerName},</p>
        <p>Thank you for joining us! We're excited to have you on board.</p>
      </div>
    </body>
    </html>
  `;
}

function generateShippingConfirmationHTML(data: ShippingEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif;">
      <h1>Your Order Has Shipped!</h1>
      <p>Hi ${data.customerName},</p>
      <p>Order #${data.orderNumber} is on its way!</p>
      ${data.trackingNumber ? `<p><strong>Tracking:</strong> ${data.trackingNumber}</p>` : ''}
      ${data.carrier ? `<p><strong>Carrier:</strong> ${data.carrier}</p>` : ''}
      ${data.estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>` : ''}
    </body>
    </html>
  `;
}

function generateOrderStatusUpdateHTML(data: OrderStatusEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif;">
      <h1>Order Status Update</h1>
      <p>Hi ${data.customerName},</p>
      <p>Your order #${data.orderNumber} status has been updated.</p>
      <p><strong>New Status:</strong> ${data.newStatus}</p>
      <p>${data.statusMessage}</p>
    </body>
    </html>
  `;
}

