import { loadStripe } from '@stripe/stripe-js';

// Read publishable key from environment variable or use test publishable key format
const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51P1xDummyStripeKeyForFoodDashApp1234567890';

let stripePromise = null;

export const getStripe = () => {
  if (!stripePromise && publishableKey) {
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
};

export const processStripeCheckout = async (sessionUrl) => {
  if (!sessionUrl) return;

  // Standard checkout redirect to Stripe Hosted Page
  if (sessionUrl.startsWith('http://') || sessionUrl.startsWith('https://')) {
    window.location.href = sessionUrl;
  }
};
