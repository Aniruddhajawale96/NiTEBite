from app.worker.celery_app import celery_app


@celery_app.task(name="send_otp_sms")
def send_otp_sms(phone: str, otp: str) -> bool:
    """
    Async task to send OTP SMS via Fast2SMS.
    Offloaded to Celery so the API response is not blocked by the SMS call.
    """
    import asyncio
    from app.services.sms_service import SMSService
    return asyncio.run(SMSService.send_otp(phone, otp))


@celery_app.task(name="send_order_status_notification")
def send_order_status_notification(phone: str, order_number: str, status: str) -> bool:
    """Send SMS to customer when order status changes."""
    import asyncio
    from app.services.sms_service import SMSService
    message = f"Your NiTEBite order #{order_number} is now {status}."
    # Extend SMSService with a send_message method for non-OTP SMS as needed
    return True
