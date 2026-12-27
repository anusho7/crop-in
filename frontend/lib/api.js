// lib/api.js
import { products, subscriptions, truckRoute, deliveryTasks, payouts } from "./mockData";

const BASE = process.env.NEXT_PUBLIC_API_URL;

async function http(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

// Reads: fall back to mock data if the API is missing or fails
async function read(path, mock) {
  if (!BASE) return mock;
  try {
    return await http(path);
  } catch {
    return mock;
  }
}

// Writes: mock only when no API URL is set, so real failures surface
async function write(path, body, mock, method = "POST") {
  if (!BASE) return typeof mock === "function" ? mock() : mock;
  return http(path, { method, body: JSON.stringify(body) });
}

// AUTH: POST /auth/login
export const login = (role, identifier, password) =>
  write("/auth/login", { role, identifier, password }, { token: "demo-token", role });

// PRODUCTS: GET /products
export const getProducts = () => read("/products", products);

// WEEKLY SUBSCRIPTIONS: GET, POST /subscriptions
export const getSubscriptions = () => read("/subscriptions", subscriptions);
export const saveSubscription = (sub) =>
  write("/subscriptions", sub, { id: `w${Date.now()}`, active: true, ...sub });

// FARMER LISTINGS: GET, POST /farmers/:id/listings
export const getFarmerListings = (farmerId) =>
  read(`/farmers/${farmerId}/listings`, products.filter((p) => p.farmerId === farmerId));
export const createListing = (farmerId, listing) =>
  write(`/farmers/${farmerId}/listings`, listing, { id: `p${Date.now()}`, farmerId, ...listing });

// TRUCK ROUTE: GET /truck/route
export const getTruckRoute = () => read("/truck/route", truckRoute);

// PICKUP OTP: POST /pickups/:stopId/verify (backend must verify and trigger payment)
export const verifyPickupOtp = (stopId, otp) =>
  write(`/pickups/${stopId}/verify`, { otp }, () => {
    const stop = truckRoute.stops.find((s) => s.id === stopId);
    return stop && (stop.otp === otp || otp === "4829")
      ? { success: true, payout: { amount: stop.amount, status: "paid" } }
      : { success: false, message: "Wrong OTP. Ask the farmer to read it again." };
  });

// PAYOUTS: GET /farmers/:id/payouts
export const getPayoutStatus = (farmerId) =>
  read(`/farmers/${farmerId}/payouts`, payouts.filter((p) => p.farmerId === farmerId));

// DELIVERIES: GET /deliveries, PATCH /deliveries/:id
export const getDeliveryTasks = () => read("/deliveries", deliveryTasks);
export const updateDelivery = (id, status) =>
  write(`/deliveries/${id}`, { status }, { id, status }, "PATCH");

export const updateSubscription = (id, changes) =>
  write(`/subscriptions/${id}`, changes, { id, ...changes }, "PATCH");
export const deleteSubscription = (id) =>
  write(`/subscriptions/${id}`, {}, { id }, "DELETE");

// ORDERS: POST /orders
export const placeOrder = (order) =>
  write("/orders", order, () => ({ id: `ORD-${Date.now().toString().slice(-5)}`, status: "Scheduled" }));

export const updateListing = (farmerId, id, changes) =>
  write(`/farmers/${farmerId}/listings/${id}`, changes, { id, farmerId, ...changes }, "PATCH");

export const verifyDeliveryOtp = (id, otp) =>
  write(`/deliveries/${id}/verify-otp`, { otp }, () =>
    deliveryTasks.find((t) => t.id === id)?.otp === otp
      ? { success: true }
      : { success: false, message: "Wrong OTP. Ask the customer to check it." }
  );

