# DB Architect Agent — Context

## Current Schema

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | UUID |
| phone | VARCHAR(15) UNIQUE | Index |
| name | VARCHAR(100) | Nullable |
| role | ENUM(customer,admin,kitchen_staff,delivery_agent) | Default: customer |
| is_active | BOOLEAN | Default: true |
| qr_token | TEXT | Nullable — latest QR JWT |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `addresses`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| user_id | FK → users | Cascade delete |
| label | VARCHAR(50) | Home/Work/Other |
| address_line1 | TEXT | |
| address_line2 | TEXT | Nullable |
| city | VARCHAR(100) | |
| state | VARCHAR(100) | |
| pincode | VARCHAR(10) | |
| landmark | VARCHAR(200) | Nullable |
| is_default | BOOLEAN | Default: false |

### `categories`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| name | VARCHAR(100) UNIQUE | |
| description | TEXT | Nullable |
| image_url | TEXT | Nullable |
| is_active | BOOLEAN | |
| sort_order | INTEGER | For menu ordering |

### `menu_items`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| category_id | FK → categories | Cascade delete |
| name | VARCHAR(200) | |
| description | TEXT | Nullable |
| price | NUMERIC(10,2) | |
| image_url | TEXT | Nullable |
| is_available | BOOLEAN | Toggled by admin |
| is_bestseller | BOOLEAN | Badge display |
| is_spicy | BOOLEAN | Badge display |
| is_veg | BOOLEAN | Filter |
| sort_order | INTEGER | |

### `cart_items`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| user_id | FK → users | Cascade delete |
| menu_item_id | FK → menu_items | Cascade delete |
| quantity | INTEGER | |
| special_instructions | TEXT | Nullable |

### `orders`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| order_number | VARCHAR(20) UNIQUE | Format: NB-XXXXXX |
| user_id | FK → users | RESTRICT delete |
| delivery_address_id | FK → addresses | RESTRICT delete |
| assigned_agent_id | FK → users | Nullable, SET NULL |
| coupon_id | FK → coupons | Nullable, SET NULL |
| status | ENUM(placed,confirmed,...) | |
| payment_status | ENUM(pending,paid,...) | |
| subtotal | NUMERIC(10,2) | |
| discount_amount | NUMERIC(10,2) | |
| delivery_fee | NUMERIC(10,2) | |
| total_amount | NUMERIC(10,2) | |
| placed_at | TIMESTAMPTZ | |
| confirmed_at | TIMESTAMPTZ | Nullable |
| delivered_at | TIMESTAMPTZ | Nullable |

### `order_items`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| order_id | FK → orders | Cascade delete |
| menu_item_id | FK → menu_items | RESTRICT delete |
| quantity | INTEGER | |
| unit_price | NUMERIC(10,2) | Snapshot at order time |
| total_price | NUMERIC(10,2) | |

### `coupons`
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) PK | |
| code | VARCHAR(20) UNIQUE | Uppercase |
| discount_type | ENUM(percentage,flat) | |
| discount_value | NUMERIC(10,2) | |
| min_order_amount | NUMERIC(10,2) | |
| max_discount_amount | NUMERIC(10,2) | Nullable — cap for % |
| usage_limit | INTEGER | Nullable |
| used_count | INTEGER | Default: 0 |
| per_user_limit | INTEGER | Default: 1 |
| valid_from | TIMESTAMPTZ | |
| valid_until | TIMESTAMPTZ | |

## Alembic Commands
```bash
# Generate migration
docker exec nitebite_api alembic revision --autogenerate -m "description"

# Apply migrations
docker exec nitebite_api alembic upgrade head

# Rollback one step
docker exec nitebite_api alembic downgrade -1

# View history
docker exec nitebite_api alembic history
```

## Model Files
`apps/backend/app/models/`
- `user.py` → User, UserRole
- `address.py` → Address
- `menu.py` → Category, MenuItem
- `cart.py` → CartItem
- `order.py` → Order, OrderItem, OrderStatus, PaymentStatus
- `coupon.py` → Coupon, DiscountType
