import { ENV } from '../_core/env';

// Dynamic import for nodemailer (CommonJS module)
const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});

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
 * Send shipping confirmation email with tracking info
 */
export async function sendShippingConfirmationEmail(data: ShippingEmailData): Promise<boolean> {
  try {
    const emailHtml = generateShippingConfirmationHTML(data);
    
    const mailOptions = {
      from: `"${ENV.appTitle}" <${process.env.SMTP_FROM || 'noreply@cortex41.com'}>`,
      to: data.customerEmail,
      subject: `Your Order #${data.orderNumber} Has Shipped! 📦`,
      html: emailHtml,
    };

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Email] Shipping confirmation (not sent, SMTP not configured):');
      console.log('To:', data.customerEmail);
      console.log('Order:', data.orderNumber);
      console.log('Tracking:', data.trackingNumber || 'N/A');
      return true;
    }

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Shipping confirmation sent to ${data.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send shipping confirmation:', error);
    return false;
  }
}

/**
 * Send order status update email
 */
export async function sendOrderStatusUpdateEmail(data: OrderStatusEmailData): Promise<boolean> {
  try {
    const emailHtml = generateOrderStatusUpdateHTML(data);
    
    const mailOptions = {
      from: `"${ENV.appTitle}" <${process.env.SMTP_FROM || 'noreply@cortex41.com'}>`,
      to: data.customerEmail,
      subject: `Order #${data.orderNumber} Status Update`,
      html: emailHtml,
    };

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Email] Order status update (not sent, SMTP not configured):');
      console.log('To:', data.customerEmail);
      console.log('Order:', data.orderNumber);
      console.log('Status:', data.newStatus);
      return true;
    }

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Order status update sent to ${data.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send order status update:', error);
    return false;
  }
}

/**
 * Generate HTML for shipping confirmation email
 */
function generateShippingConfirmationHTML(data: ShippingEmailData): string {
  const itemsHTML = data.items.map(item => `
    <li style="margin-bottom: 8px; font-size: 14px; color: #374151;">
      ${item.name} (Qty: ${item.quantity})
    </li>
  `).join('');

  const trackingHTML = data.trackingNumber ? `
    <div style="background-color: #f0fdf4; border: 2px solid #10b981; border-radius: 8px; padding: 20px; margin: 30px 0; text-align: center;">
      <p style="margin: 0 0 10px 0; font-size: 14px; color: #065f46; font-weight: 600;">Tracking Number</p>
      <p style="margin: 0 0 15px 0; font-size: 24px; color: #047857; font-weight: bold; letter-spacing: 1px;">${data.trackingNumber}</p>
      ${data.carrier ? `<p style="margin: 0; font-size: 14px; color: #065f46;">Carrier: ${data.carrier}</p>` : ''}
    </div>
  ` : '';

  const deliveryHTML = data.estimatedDelivery ? `
    <p style="margin: 20px 0; font-size: 16px; color: #374151;">
      <strong>Estimated Delivery:</strong> ${data.estimatedDelivery}
    </p>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Shipping Confirmation</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <tr>
                <td style="background: linear-gradient(135deg, #10b981 0%, #06b6d4 100%); padding: 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Your Order Has Shipped! 📦</h1>
                  <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px;">Order #${data.orderNumber}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Hi ${data.customerName},</p>
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    Great news! Your order is on its way. ${data.trackingNumber ? 'You can track your package using the information below.' : 'We\'ll send you tracking information as soon as it\'s available.'}
                  </p>
                  
                  ${trackingHTML}
                  ${deliveryHTML}
                  
                  <h2 style="margin: 30px 0 15px 0; font-size: 20px; color: #111827;">Items Shipped</h2>
                  <ul style="margin: 0; padding-left: 20px;">
                    ${itemsHTML}
                  </ul>
                  
                  <div style="margin: 40px 0; text-align: center;">
                    <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/my-orders" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #10b981 0%, #06b6d4 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">Track Your Order</a>
                  </div>
                  
                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280;">
                    Questions? Contact us at <a href="mailto:support@cortex41.com" style="color: #10b981; text-decoration: none;">support@cortex41.com</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
                    Thank you for choosing ${ENV.appTitle}!
                  </p>
                  <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                    © ${new Date().getFullYear()} ${ENV.appTitle}. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

/**
 * Generate HTML for order status update email
 */
function generateOrderStatusUpdateHTML(data: OrderStatusEmailData): string {
  const statusColors: Record<string, string> = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    shipped: '#10b981',
    delivered: '#10b981',
    completed: '#10b981',
    cancelled: '#ef4444',
    refunded: '#6b7280',
  };

  const statusColor = statusColors[data.newStatus] || '#6b7280';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Status Update</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <tr>
                <td style="background-color: ${statusColor}; padding: 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Order Status Update</h1>
                  <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px;">Order #${data.orderNumber}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Hi ${data.customerName},</p>
                  <p style="margin: 0 0 30px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    ${data.statusMessage}
                  </p>
                  
                  <div style="background-color: #f9fafb; border-left: 4px solid ${statusColor}; padding: 20px; margin: 30px 0;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">Order Status</p>
                    <p style="margin: 0; font-size: 24px; color: ${statusColor}; font-weight: bold; text-transform: capitalize;">${data.newStatus}</p>
                  </div>
                  
                  <div style="margin: 40px 0; text-align: center;">
                    <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/my-orders" style="display: inline-block; padding: 14px 32px; background-color: ${statusColor}; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">View Order Details</a>
                  </div>
                  
                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280;">
                    Questions? Contact us at <a href="mailto:support@cortex41.com" style="color: ${statusColor}; text-decoration: none;">support@cortex41.com</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
                    Thank you for choosing ${ENV.appTitle}!
                  </p>
                  <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                    © ${new Date().getFullYear()} ${ENV.appTitle}. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

