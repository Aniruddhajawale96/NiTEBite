# QA Tester Agent — Tasks

> Write tests after the corresponding backend feature is marked ✅ in TASKS.md.

---

## 🔲 QA-01 — Test Infrastructure Setup
**Depends on:** B-01

**Steps:**
1. Add `pytest==8.x`, `pytest-asyncio`, `httpx` to `requirements.txt`
2. Create `tests/conftest.py` with:
   - Test app instance
   - Async HTTP client fixture
   - OTP injection helper
   - Customer + admin JWT fixtures
   - Seeded menu fixture
3. Verify `pytest tests/` runs without errors (even with no test files)

**Commit:** `test: set up pytest infrastructure with async fixtures`

---

## 🔲 QA-02 — Auth Tests
**Depends on:** B-02, QA-01

- `test_send_otp_returns_200`
- `test_verify_correct_otp_returns_tokens`
- `test_verify_wrong_otp_returns_400`
- `test_refresh_valid_token_returns_new_tokens`
- `test_refresh_tampered_token_returns_401`
- `test_new_user_created_on_first_login`

**Commit:** `test(auth): OTP send, verify, refresh, new user creation`

---

## 🔲 QA-03 — Menu Tests
**Depends on:** B-04, QA-01

- `test_full_menu_returns_categories_with_items`
- `test_unavailable_items_filtered_out`
- `test_category_filter`
- `test_veg_filter`
- `test_search_filter`
- `test_item_not_found_returns_404`

**Commit:** `test(menu): full menu, filters, 404 on unknown item`

---

## 🔲 QA-04 — Cart Tests
**Depends on:** B-06, QA-01

- `test_add_item_to_cart`
- `test_add_same_item_increments_quantity`
- `test_update_quantity`
- `test_remove_item`
- `test_clear_cart`
- `test_add_unavailable_item_returns_404`
- `test_cart_requires_auth`

**Commit:** `test(cart): add, update, remove, clear, auth guard`

---

## 🔲 QA-05 — Order Tests
**Depends on:** B-07, QA-01

- `test_place_order_clears_cart`
- `test_place_order_with_empty_cart_returns_400`
- `test_cancel_placed_order`
- `test_cancel_confirmed_order_returns_400`
- `test_admin_status_update_lifecycle`
- `test_order_number_format`

**Commit:** `test(orders): place, cancel, status lifecycle`

---

## 🔲 QA-06 — Coupon Tests
**Depends on:** B-08, QA-01

- `test_percentage_coupon_discount`
- `test_flat_coupon_discount`
- `test_expired_coupon_returns_400`
- `test_below_min_order_returns_400`
- `test_per_user_limit_enforced`
- `test_usage_limit_enforced`

**Commit:** `test(coupons): discount calculation, all validation rules`

---

## 🔲 QA-07 — QR Tests
**Depends on:** B-09, QA-01

- `test_generate_qr_returns_png`
- `test_validate_qr_token_returns_jwt`
- `test_invalidated_qr_returns_401`
- `test_expired_qr_returns_401`

**Commit:** `test(qr): generate, validate, invalidation`
