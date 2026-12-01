# Admin Dashboard Agent — Context

## Admin API Endpoints

### Orders
| Method | URL | Notes |
|--------|-----|-------|
| GET | `/admin/orders` | Filter by `?status=placed` etc. |
| GET | `/admin/orders/{id}` | Full order detail |
| PATCH | `/admin/orders/{id}/status` | Body: `{status, estimated_delivery_time?}` |
| PATCH | `/admin/orders/{id}/assign-agent` | Body: `{agent_id}` |

### Menu Management
| Method | URL | Notes |
|--------|-----|-------|
| POST | `/admin/menu/categories` | Create category |
| PUT | `/admin/menu/categories/{id}` | Update |
| DELETE | `/admin/menu/categories/{id}` | Delete |
| POST | `/admin/menu/items` | Create item |
| PUT | `/admin/menu/items/{id}` | Update |
| PATCH | `/admin/menu/items/{id}/toggle` | Toggle availability |
| DELETE | `/admin/menu/items/{id}` | Delete |
| GET/POST/PUT/DELETE | `/admin/menu/coupons` | Coupon CRUD |

### Customers
| Method | URL |
|--------|-----|
| GET | `/admin/customers` |
| GET | `/admin/customers/{id}` |
| GET | `/admin/customers/{id}/orders` |
| PATCH | `/admin/customers/{id}/toggle-active` |

### Analytics
| Method | URL |
|--------|-----|
| GET | `/admin/analytics/summary` |
| GET | `/admin/analytics/revenue?from_date=&to_date=` |
| GET | `/admin/analytics/popular-items?limit=10` |

### Staff
| Method | URL |
|--------|-----|
| GET | `/admin/staff` |
| POST | `/admin/staff` |
| PATCH | `/admin/staff/{id}/role` |
| PATCH | `/admin/staff/{id}/toggle-active` |
| DELETE | `/admin/staff/{id}` |

## WebSocket (Admin Live Feed)
```
ws://localhost:8000/ws/admin/orders?token=<admin_access_token>

Events received:
{ event: "new_order", order_id, order_number, total_amount }
{ event: "order_cancelled", order_id }
```

## Admin Screens
| Screen | Purpose |
|--------|---------|
| Login | Phone OTP, role-gated |
| Live Orders Board | WebSocket feed — new orders pop in real time |
| Order Detail | Full order view + status update actions |
| Menu Management | Category + item CRUD, availability toggle |
| Coupon Management | Create/edit/disable coupons |
| Customer List | Browse, view history, disable account |
| Staff Management | Add/edit/remove kitchen/delivery staff |
| Analytics Dashboard | Revenue chart, order count, popular items |

## Order Status Update (Kitchen View)
Kitchen staff only change status forward:
```
PLACED → (confirm) → CONFIRMED → (start prep) → PREPARING → (dispatch) → OUT_FOR_DELIVERY → (deliver) → DELIVERED
```
Each transition is a single button click on the order card.
