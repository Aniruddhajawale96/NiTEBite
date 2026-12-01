import httpx
from app.core.config import settings


class SMSService:
    BASE_URL = "https://www.fast2sms.com/dev/bulkV2"

    @staticmethod
    async def send_otp(phone: str, otp: str) -> bool:
        """Send OTP SMS via Fast2SMS. Returns True on success."""
        # Strip country code if present (Fast2SMS expects 10-digit Indian numbers)
        number = phone.lstrip("+").lstrip("91") if phone.startswith(("+91", "91")) else phone

        headers = {"authorization": settings.FAST2SMS_API_KEY}
        payload = {
            "variables_values": otp,
            "route": "otp",
            "numbers": number,
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(SMSService.BASE_URL, headers=headers, data=payload)
            data = response.json()
            return data.get("return", False)
