/**
 * Shared TypeScript types for Abonnement Kontrol
 */

export type BillingCycle = "monthly" | "quarterly" | "yearly";

export type UsageFrequency =
  | "daily"
  | "weekly"
  | "monthly"
  | "rarely"
  | "never";

export type SubscriptionStatus = "active" | "paused" | "cancelled";

export type CancellationMethod = "online" | "email" | "phone" | "letter";
