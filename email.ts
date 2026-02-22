import nodemailer from 'nodemailer';

// Lazy initialization to avoid crashing if env vars are missing
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    const host = process.env.EMAIL_HOST;
    const port = parseInt(process.env.EMAIL_PORT || '587');
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!host || !user || !pass) {
      console.warn('Email configuration missing. Emails will not be sent.');
      return null;
    }

    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }
  return transporter;
}

export async function sendOrderConfirmation(email: string, orderDetails: any) {
  const t = getTransporter();
  if (!t) return;

  const itemsHtml = orderDetails.items.map((item: any) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name} x ${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">৳${(item.price * item.quantity).toLocaleString()}</td>
    </tr>
  `).join('');

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: #3b82f6;">Order Confirmation</h2>
      <p>Hello ${orderDetails.userName},</p>
      <p>Thank you for your order! Your order ID is <strong>#${orderDetails.orderId}</strong>.</p>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f9fafb;">
            <th style="padding: 10px; text-align: left;">Item</th>
            <th style="padding: 10px; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td style="padding: 10px; font-weight: bold;">Total</td>
            <td style="padding: 10px; font-weight: bold; text-align: right;">৳${orderDetails.totalAmount.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      <p><strong>Shipping Address:</strong><br>${orderDetails.address}</p>
      <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
      
      <p style="margin-top: 30px; font-size: 12px; color: #6b7280;">If you have any questions, please contact our support.</p>
    </div>
  `;

  try {
    await t.sendMail({
      from: `"AmarShop" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Order Confirmation #${orderDetails.orderId}`,
      html,
    });
    console.log(`Order confirmation sent to ${email}`);
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
  }
}

export async function sendShippingConfirmation(email: string, orderDetails: any) {
  const t = getTransporter();
  if (!t) return;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: #10b981;">Your Order has Shipped!</h2>
      <p>Hello ${orderDetails.userName},</p>
      <p>Great news! Your order <strong>#${orderDetails.orderId}</strong> has been shipped and is on its way to you.</p>
      
      <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Estimated Delivery:</strong> 1-2 business days</p>
      </div>

      <p><strong>Shipping Address:</strong><br>${orderDetails.address}</p>
      
      <p style="margin-top: 30px; font-size: 12px; color: #6b7280;">Thank you for shopping with AmarShop!</p>
    </div>
  `;

  try {
    await t.sendMail({
      from: `"AmarShop" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Your Order #${orderDetails.orderId} has been Shipped`,
      html,
    });
    console.log(`Shipping confirmation sent to ${email}`);
  } catch (error) {
    console.error('Failed to send shipping confirmation email:', error);
  }
}
