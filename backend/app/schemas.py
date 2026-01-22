from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

# Pydantic models
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    token: str
    user_id: int
    email: str

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    completed: bool
    created_at: datetime
    updated_at: datetime

    # Allows model creation from ORM objects or attribute-based objects
    class Config:
        from_attributes = True

class ActivityLogResponse(BaseModel):
    id: int
    task_id: int
    old_status: Optional[bool]
    new_status: Optional[bool]
    timestamp: datetime
    action: str

    class Config:
        from_attributes = True

class TaskStats(BaseModel):
    total: int
    completed: int
    pending: int

class PaginatedTasks(BaseModel):
    count: int
    next: Optional[str]
    previous: Optional[str]
    results: List[TaskResponse]
