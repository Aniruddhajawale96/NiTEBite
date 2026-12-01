# Frontend Developer Agent — Context

## Product Summary
NiTEBite is a cloud kitchen. Customers visit the website, log in with their phone, browse Maggi & Fries menu, add to cart, place an order, and track it in real time.

## User Journey
```
Land on homepage
      ↓
Enter phone → receive OTP → enter OTP → logged in
      ↓
Browse menu (categories + items)
      ↓
Add items to cart → apply coupon (optional)
      ↓
Choose delivery address (saved or new)
      ↓
Place order → see order confirmation
      ↓
Track order status in real time (WebSocket)
      ↓
Order delivered → see receipt
```

## Key API Endpoints (what you'll call)

### Auth
| Method | URL | Body | Response |
|--------|-----|------|----------|
| POST | `/auth/send-otp` | `{phone}` | `{message, phone}` |
| POST | `/auth/verify-otp` | `{phone, otp}` | `{access_token, refresh_token}` |
| POST | `/auth/refresh` | `{refresh_token}` | `{access_token, refresh_token}` |

### Menu
| Method | URL | Response |
|--------|-----|----------|
| GET | `/menu/` | `[{category, items:[...]}]` |
| GET | `/menu/items?search=&is_veg=&category_id=` | `[items]` |

### Cart
| Method | URL | Body | Auth |
|--------|-----|------|------|
| GET | `/cart/` | — | ✅ |
| POST | `/cart/` | `{menu_item_id, quantity}` | ✅ |
| PUT | `/cart/{item_id}` | `{quantity}` | ✅ |
| DELETE | `/cart/{item_id}` | — | ✅ |

### Orders
| Method | URL | Body | Auth |
|--------|-----|------|------|
| POST | `/orders/` | `{delivery_address_id, coupon_code?}` | ✅ |
| GET | `/orders/` | — | ✅ |
| GET | `/orders/{id}` | — | ✅ |
| POST | `/orders/{id}/cancel` | — | ✅ |

### Profile & Addresses
| Method | URL | Auth |
|--------|-----|------|
| GET | `/profile/` | ✅ |
| PUT | `/profile/` | ✅ |
| GET | `/profile/addresses` | ✅ |
| POST | `/profile/addresses` | ✅ |
| PUT | `/profile/addresses/{id}` | ✅ |
| DELETE | `/profile/addresses/{id}` | ✅ |

### QR
| Method | URL | Auth |
|--------|-----|------|
| GET | `/qr/generate` | ✅ — returns PNG image |
| GET | `/qr/validate/{token}` | ❌ — returns JWT tokens |

## WebSocket
```
Customer order tracking: ws://localhost:8000/ws/orders/{order_id}?token=<access_token>
Events received: { event: "order_status_update", status: "preparing", ... }
```

## Screens to Build
| Screen | Route | Depends on |
|--------|-------|------------|
| Landing / Home | `/` | — |
| Auth (phone + OTP) | `/login` | B-02 |
| Menu | `/menu` | B-04 |
| Item detail | `/menu/:id` | B-04 |
| Cart | `/cart` | B-06 |
| Checkout | `/checkout` | B-07, B-08 |
| Order confirmation | `/orders/:id` | B-07 |
| Order tracking | `/track/:id` | B-10 |
| Order history | `/orders` | B-07 |
| Profile | `/profile` | B-03 |
| QR login landing | `/qr-login` | B-09 |

## Frontend Location
`/NITEBITE/apps/frontend/` — currently a placeholder. Set up your framework here.
