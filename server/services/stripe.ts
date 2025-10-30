import Stripe from 'stripe';

// Initialize Stripe with secret key from environment
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';

if (!stripeSecretKey) {
  console.warn('⚠️  STRIPE_SECRET_KEY not set. Stripe payments will not work.');
}

export const stripe = stripeSecretKey 
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2024-12-18.acacia',
    })
  : null;

/**
 * Create a payment intent for checkout
 */
export async function createPaymentIntent(amount: number, currency: string = 'USD', metadata?: Record<string, string>) {
  if (!stripe) {
    throw new Error('Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable.');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: currency.toLowerCase(),
    metadata: metadata || {},
    automatic_payment_methods: {
      enabled: true,
    },
  });

  return paymentIntent;
}

/**
 * Retrieve a payment intent
 */
export async function getPaymentIntent(paymentIntentId: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  return await stripe.paymentIntents.retrieve(paymentIntentId);
}

/**
 * Create a customer in Stripe
 */
export async function createStripeCustomer(email: string, name?: string, metadata?: Record<string, string>) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  return await stripe.customers.create({
    email,
    name,
    metadata,
  });
}

/**
 * Create a subscription
 */
export async function createSubscription(customerId: string, priceId: string, metadata?: Record<string, string>) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  return await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    metadata,
  });
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(subscriptionId: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  return await stripe.subscriptions.cancel(subscriptionId);
}

