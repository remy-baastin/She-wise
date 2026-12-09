// Marketplace API client, demo account and cart state (browser storage).

export type Role = 'buyer' | 'producer' | 'investor';

export interface Account {
  role: Role;
  id: string;
  name: string;
}

export interface Product {
  id: string;
  producer_id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  price: number;
  unit: string;
  stock: number;
  min_order: number;
  lead_days: number;
  city: string;
  state: string;
}

export interface ProducerCard {
  id: string;
  name: string;
  owner: string;
  city: string;
  state: string;
  rating: number;
  category: string;
  stage: string;
  skills: string[];
  funding_need?: number;
  monthly_revenue?: number;
  readiness?: number;
}

export interface Match<T = any> {
  score: number;
  features: Record<string, number>;
  reasons: string[];
  [key: string]: any;
}

export interface CartLine {
  product: Product;
  qty: number;
}

const API = '/api/market';

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export const post = <T = any>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) });

// ---- account (demo identity) -------------------------------------------

const ACCOUNT_KEY = 'wise_market_account';
const CART_KEY = 'wise_market_cart';
const DEFAULT_ACCOUNT: Account = { role: 'buyer', id: 'b001', name: 'Arun' };

export function getAccount(): Account {
  if (typeof window === 'undefined') return DEFAULT_ACCOUNT;
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || '') as Account;
  } catch {
    return DEFAULT_ACCOUNT;
  }
}

export function setAccount(a: Account) {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(a));
  window.dispatchEvent(new Event('wise-account'));
}

// ---- cart --------------------------------------------------------------

export function getCart(): CartLine[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event('wise-cart'));
}

export function addToCart(product: Product, qty = 1) {
  const lines = getCart();
  const existing = lines.find((l) => l.product.id === product.id);
  if (existing) existing.qty += qty;
  else lines.push({ product, qty: Math.max(qty, product.min_order) });
  saveCart(lines);
}

export function logEvent(event: 'view' | 'save' | 'cart' | 'order' | 'interest', itemId: string) {
  const a = getAccount();
  post('/events', { user_id: a.id, item_id: itemId, event }).catch(() => {});
}

export const inr = (n: number) =>
  '₹' + Math.round(n).toLocaleString('en-IN');

// Loads Razorpay Checkout script on demand.
export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}
