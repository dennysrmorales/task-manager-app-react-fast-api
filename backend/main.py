import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

sentry_sdk.init(
    dsn="https://2e62af8a76c3d180ed88bcfc7ffe9d62@o4510689671708672.ingest.us.sentry.io/4510751449153536",
    integrations=[FastApiIntegration()],
    traces_sample_rate=1.0,  # full tracing for demo
)

from app.main import app

__all__ = ["app"]