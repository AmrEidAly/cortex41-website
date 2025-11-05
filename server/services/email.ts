import { ENV } from '../_core/env';

// Dynamic import for nodemailer (CommonJS module)
const nodemailer = require('nodemailer');

// Email configuration
// For production, use a real SMTP service like SendGrid, AWS SES, or Resend
// For development, emails will be logged to console
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});

// Verify connection configuration (only if SMTP is configured)
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter.verify((error, success) => {
    if (error) {
      console.warn('[Email] SMTP connection failed:', error.message);
    } else {
      console.log('[Email] SMTP server is ready to send emails');
    }
  });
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

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(data: OrderEmailData): Promise<boolean> {
  try {
    const emailHtml = generateOrderConfirmationHTML(data);
    
    const mailOptions = {
      from: `"${ENV.appTitle}" <${process.env.SMTP_FROM || 'noreply@cortex41.com'}>`,
      to: data.customerEmail,
      subject: `Order Confirmation #${data.orderNumber} - Thank You! 🎉`,
      html: emailHtml,
    };

    // If SMTP is not configured, log email to console instead
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Email] Order confirmation email (not sent, SMTP not configured):');
      console.log('To:', data.customerEmail);
      console.log('Subject:', mailOptions.subject);
      console.log('Order:', data.orderNumber);
      return true; // Return success for development
    }

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Order confirmation sent to ${data.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send order confirmation:', error);
    return false;
  }
}

/**
 * Send order notification to admin
 */
export async function sendAdminOrderNotification(data: OrderEmailData): Promise<boolean> {
  try {
    const emailHtml = generateAdminOrderNotificationHTML(data);
    
    const mailOptions = {
      from: `"${ENV.appTitle}" <${process.env.SMTP_FROM || 'noreply@cortex41.com'}>`,
      to: process.env.ADMIN_EMAIL || ENV.ownerName,
      subject: `New Order #${data.orderNumber} - ${data.customerName}`,
      html: emailHtml,
    };

    // If SMTP is not configured, log email to console instead
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Email] Admin order notification (not sent, SMTP not configured):');
      console.log('Order:', data.orderNumber);
      console.log('Customer:', data.customerName);
      console.log('Total:', data.total);
      return true; // Return success for development
    }

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Admin notification sent for order ${data.orderNumber}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send admin notification:', error);
    return false;
  }
}

/**
 * Send welcome email to new customer
 */
export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
  try {
    const emailHtml = generateWelcomeEmailHTML(data);
    
    const mailOptions = {
      from: `"${ENV.appTitle}" <${process.env.SMTP_FROM || 'noreply@cortex41.com'}>`,
      to: data.customerEmail,
      subject: `Welcome to ${ENV.appTitle}! 🎉`,
      html: emailHtml,
    };

    // If SMTP is not configured, log email to console instead
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Email] Welcome email (not sent, SMTP not configured):');
      console.log('To:', data.customerEmail);
      console.log('Name:', data.customerName);
      return true; // Return success for development
    }

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Welcome email sent to ${data.customerEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send welcome email:', error);
    return false;
  }
}

/**
 * Generate HTML for order confirmation email
 */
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
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); padding: 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Thank You for Your Order!</h1>
                  <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px;">Order #${data.orderNumber}</p>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Hi ${data.customerName},</p>
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    We've received your order and it's being processed. You'll receive another email when your order ships.
                  </p>
                  
                  <!-- Order Summary -->
                  <h2 style="margin: 30px 0 20px 0; font-size: 20px; color: #111827;">Order Summary</h2>
                  <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                    <thead>
                      <tr style="background-color: #f9fafb;">
                        <th style="padding: 12px; text-align: left; font-size: 14px; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb;">Product</th>
                        <th style="padding: 12px; text-align: center; font-size: 14px; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb;">Qty</th>
                        <th style="padding: 12px; text-align: right; font-size: 14px; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb;">Price</th>
                        <th style="padding: 12px; text-align: right; font-size: 14px; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb;">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsHTML}
                    </tbody>
                  </table>
                  
                  <!-- Totals -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 20px;">
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Subtotal:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; text-align: right;">$${data.subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Shipping:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; text-align: right;">$${data.shipping.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-size: 14px; color: #6b7280;">Tax:</td>
                      <td style="padding: 8px 0; font-size: 14px; color: #111827; text-align: right;">$${data.tax.toFixed(2)}</td>
                    </tr>
                    <tr style="border-top: 2px solid #e5e7eb;">
                      <td style="padding: 12px 0 0 0; font-size: 18px; font-weight: bold; color: #111827;">Total:</td>
                      <td style="padding: 12px 0 0 0; font-size: 18px; font-weight: bold; color: #8b5cf6; text-align: right;">$${data.total.toFixed(2)}</td>
                    </tr>
                  </table>
                  
                  <!-- Shipping Address -->
                  <h2 style="margin: 30px 0 15px 0; font-size: 20px; color: #111827;">Shipping Address</h2>
                  <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
                    ${data.shippingAddress.address}<br>
                    ${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zip}<br>
                    ${data.shippingAddress.country}
                  </p>
                  
                  <!-- Payment Method -->
                  <h2 style="margin: 30px 0 15px 0; font-size: 20px; color: #111827;">Payment Method</h2>
                  <p style="margin: 0; font-size: 14px; color: #6b7280;">${data.paymentMethod}</p>
                  
                  <!-- CTA Button -->
                  <div style="margin: 40px 0; text-align: center;">
                    <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/my-orders" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">View Order Status</a>
                  </div>
                  
                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280;">
                    Questions about your order? Contact us at <a href="mailto:support@cortex41.com" style="color: #8b5cf6; text-decoration: none;">support@cortex41.com</a>
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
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
 * Generate HTML for admin order notification
 */
function generateAdminOrderNotificationHTML(data: OrderEmailData): string {
  const itemsHTML = data.items.map(item => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${(item.quantity * item.price).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Order Notification</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
              <tr>
                <td style="background-color: #10b981; padding: 30px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 24px;">New Order Received! 🎉</h1>
                  <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px;">Order #${data.orderNumber}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 30px;">
                  <h2 style="margin: 0 0 15px 0; font-size: 18px; color: #111827;">Customer Information</h2>
                  <p style="margin: 0 0 5px 0; font-size: 14px; color: #374151;"><strong>Name:</strong> ${data.customerName}</p>
                  <p style="margin: 0 0 5px 0; font-size: 14px; color: #374151;"><strong>Email:</strong> ${data.customerEmail}</p>
                  <p style="margin: 0 0 20px 0; font-size: 14px; color: #374151;"><strong>Address:</strong> ${data.shippingAddress.address}, ${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zip}</p>
                  
                  <h2 style="margin: 20px 0 15px 0; font-size: 18px; color: #111827;">Order Items</h2>
                  <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb;">
                    <thead>
                      <tr style="background-color: #f9fafb;">
                        <th style="padding: 8px; text-align: left; font-size: 12px; font-weight: 600; color: #374151;">Product</th>
                        <th style="padding: 8px; text-align: center; font-size: 12px; font-weight: 600; color: #374151;">Qty</th>
                        <th style="padding: 8px; text-align: right; font-size: 12px; font-weight: 600; color: #374151;">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsHTML}
                    </tbody>
                  </table>
                  
                  <p style="margin: 20px 0 0 0; font-size: 18px; font-weight: bold; color: #111827; text-align: right;">
                    Total: <span style="color: #10b981;">$${data.total.toFixed(2)}</span>
                  </p>
                  
                  <div style="margin: 30px 0; text-align: center;">
                    <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/admin/orders" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 600;">View in Admin</a>
                  </div>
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
 * Generate HTML for welcome email
 */
function generateWelcomeEmailHTML(data: WelcomeEmailData): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <tr>
                <td style="background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); padding: 50px 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">Welcome to ${ENV.appTitle}! 🎉</h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; font-size: 18px; color: #374151;">Hi ${data.customerName},</p>
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    Thank you for joining ${ENV.appTitle}! We're excited to have you on board.
                  </p>
                  <p style="margin: 0 0 30px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    We're here to help you transform your vision into value with our AI-powered computer vision solutions.
                  </p>
                  
                  <div style="background-color: #f9fafb; border-left: 4px solid #8b5cf6; padding: 20px; margin: 30px 0;">
                    <h2 style="margin: 0 0 15px 0; font-size: 18px; color: #111827;">Getting Started</h2>
                    <ul style="margin: 0; padding-left: 20px; color: #374151; font-size: 14px; line-height: 1.8;">
                      <li>Explore our <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/products" style="color: #8b5cf6; text-decoration: none;">product catalog</a></li>
                      <li>Browse <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/use-cases" style="color: #8b5cf6; text-decoration: none;">industry solutions</a></li>
                      <li>Read our <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/blog" style="color: #8b5cf6; text-decoration: none;">latest blog posts</a></li>
                      <li>Complete your <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/profile" style="color: #8b5cf6; text-decoration: none;">profile</a></li>
                    </ul>
                  </div>
                  
                  <div style="margin: 40px 0; text-align: center;">
                    <a href="${process.env.VITE_APP_URL || 'https://cortex41.com'}/dashboard" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600;">Go to Dashboard</a>
                  </div>
                  
                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280;">
                    Need help? Contact us at <a href="mailto:support@cortex41.com" style="color: #8b5cf6; text-decoration: none;">support@cortex41.com</a>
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

