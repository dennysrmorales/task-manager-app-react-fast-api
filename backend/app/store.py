"""
In-memory data store for tasks, activity logs, and users.
All data is lost on server restart (intentional for this exercise).
"""
from typing import Dict, List
from collections import defaultdict

# NOTE:
# This in-memory store is not thread-safe and assumes a single-process runtime.
# This is acceptable for a take-home exercise but would require synchronization
# or a proper persistence layer in production.

# In-memory data stores
# Tasks are stored in a dictionary keyed by task ID
tasks: Dict[int, dict] = {}

# Activity logs are stored in a list, keyed by task_id for quick lookup
# Using defaultdict for convenience
activity_logs: Dict[int, List[dict]] = defaultdict(list)

# Users are keyed by token to keep authentication checks O(1)
# and avoid coupling route handlers to user lookup logic.
# Also maintain a separate dict by email for login
users_by_token: Dict[str, dict] = {}
users_by_email: Dict[str, dict] = {}

# ID counters
# ID counters simulate auto-incrementing primary keys.
# This mirrors how a real database would behave and keeps
# entity creation logic consistent across the app.
next_task_id: int = 1
next_activity_id: int = 1
next_user_id: int = 1

# Hardcoded default user for authentication
# In a real system, this would be configurable or have proper user management
DEFAULT_USER_EMAIL = "admin@example.com"
DEFAULT_USER_PASSWORD = "admin123"
DEFAULT_TOKEN = "dummy-token-12345"

def init_default_user():
    """Initialize the default user in memory."""
    global next_user_id, users_by_token, users_by_email
    
    user = {
        "id": next_user_id,
        "email": DEFAULT_USER_EMAIL,
        "username": "admin",
        "password": DEFAULT_USER_PASSWORD,
        "token": DEFAULT_TOKEN
    }
    
    users_by_token[DEFAULT_TOKEN] = user
    users_by_email[DEFAULT_USER_EMAIL] = user
    next_user_id += 1

# NOTE:
# A default user is created eagerly on startup to simplify the authentication flow.
# In a real system, user creation and token issuance would be dynamic.
init_default_user()
