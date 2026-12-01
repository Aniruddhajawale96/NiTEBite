# QA Tester Agent — Context

## How Auth Works in Tests
Fast2SMS is not called in tests. Instead, write OTP directly to Redis in the fixture:

```python
import redis.asyncio as aioredis

async def inject_otp(phone: str, otp: str = "123456"):
    r = aioredis.from_url("redis://localhost:6380/0")
    await r.setex(f"otp:{phone}", 600, otp)
    await r.aclose()
```

Then call `POST /api/v1/auth/verify-otp` with that OTP to get a real JWT.

## Test Database
Add `nitebite_test` DB in docker-compose for isolation. Or use the same DB with rollback transactions per test.

## Key Fixtures Needed
```python
@pytest.fixture
async def db(): ...              # fresh DB session per test

@pytest.fixture
async def client(): ...          # AsyncClient pointing to test app

@pytest.fixture
async def customer_token(): ...  # JWT for a test customer

@pytest.fixture
async def admin_token(): ...     # JWT for a test admin

@pytest.fixture
async def seeded_menu(): ...     # 1 category + 2 items in DB
```

## Critical Test Cases Per Feature

### Auth
- send-otp → 200
- verify with correct OTP → 200 + tokens
- verify with wrong OTP → 400
- verify with expired OTP → 400
- refresh with valid token → 200 + new tokens
- refresh with tampered token → 401
- new user created on first verify ✓

### Orders
- place order with empty cart → 400
- place order with unavailable item → 400
- cancel PLACED order → 200
- cancel CONFIRMED order → 400
- status update PLACED → CONFIRMED → valid
- status update skipping steps → document expected behavior

### Coupons
- apply valid % coupon → correct discount
- apply expired coupon → 400
- apply below min order → 400
- exceed per_user_limit → 400
- exceed usage_limit → 400

## Running Tests
```bash
docker exec nitebite_api pytest tests/ -v
```
