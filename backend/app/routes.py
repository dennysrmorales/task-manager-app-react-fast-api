from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List
from datetime import datetime
from . import store
from .schemas import (
    LoginRequest, LoginResponse, TaskCreate, TaskUpdate, TaskResponse,
    ActivityLogResponse, TaskStats, PaginatedTasks
)
from .auth import get_current_user, login
# NOTE:
# Authentication is intentionally minimal for this exercise to focus on
# authorization boundaries and request scoping rather than token mechanics.

router = APIRouter()

# Auth routes
@router.post("/api/auth/login", response_model=LoginResponse)
def login_route(request: LoginRequest):
    return login(request)

# Task routes

# NOTE:
# This endpoint uses limit/offset pagination for simplicity.
# Cursor-based pagination would scale better for large datasets
# but adds complexity not needed for this exercise.
@router.get("/api/tasks/", response_model=PaginatedTasks)
def list_tasks(
    # page is 1-based to align with common REST pagination conventions
    page: int = 1,
    pageSize: int = Query(10, alias="pageSize", ge=1, le=100),
    current_user = Depends(get_current_user)
):
    if page < 1:
        raise HTTPException(status_code=400, detail="page must be >= 1")
    # Get all tasks and sort by created_at descending (newest first)
    all_tasks = list(store.tasks.values())
    all_tasks.sort(key=lambda t: t["created_at"], reverse=True)
    
    total = len(all_tasks)
    offset = (page - 1) * pageSize
    paginated_tasks = all_tasks[offset:offset + pageSize]
    
    # Include pageSize in next/previous URLs to preserve it across pagination
    page_size_param = f"&pageSize={pageSize}" if pageSize != 10 else ""
    next_page = f"/api/tasks/?page={page + 1}{page_size_param}" if offset + pageSize < total else None
    prev_page = f"/api/tasks/?page={page - 1}{page_size_param}" if page > 1 else None

    # NOTE:
    # Returning next/previous URLs keeps pagination logic on the server,
    # allowing the client to remain simple and loosely coupled.
    return PaginatedTasks(
        count=total,
        next=next_page,
        previous=prev_page,
        results=[TaskResponse(**task) for task in paginated_tasks]
    )

@router.post("/api/tasks/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    task_data: TaskCreate,
    current_user = Depends(get_current_user)
):
    now = datetime.utcnow()
    task_id = store.next_task_id
    # Simulate auto-incrementing primary keys (mirrors DB behavior)
    store.next_task_id += 1
    
    task = {
        "id": task_id,
        "title": task_data.title,
        "description": task_data.description,
        "completed": False,
        "created_at": now,
        "updated_at": now
    }
    
    store.tasks[task_id] = task
    
    # Log creation
    activity = {
        "id": store.next_activity_id,
        "task_id": task_id,
        "old_status": None,
        "new_status": False,
        "timestamp": now,
        "action": "created"
    }
    store.next_activity_id += 1
    store.activity_logs[task_id].append(activity)
    
    return TaskResponse(**task)

@router.get("/api/tasks/stats/", response_model=TaskStats)
def get_stats(
    current_user = Depends(get_current_user)
):
    all_tasks = list(store.tasks.values())
    total = len(all_tasks)
    completed = sum(1 for task in all_tasks if task["completed"])
    pending = total - completed
    return TaskStats(total=total, completed=completed, pending=pending)

@router.get("/api/tasks/{task_id}/", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user = Depends(get_current_user)
):
    task = store.tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return TaskResponse(**task)

@router.put("/api/tasks/{task_id}/", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    current_user = Depends(get_current_user)
):
    task = store.tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    old_status = task["completed"]
    # exclude_unset allows partial updates while still using PUT.
    # PATCH would be another valid choice depending on API conventions.
    update_data = task_data.dict(exclude_unset=True)
    
    # Update task fields
    if "title" in update_data:
        task["title"] = update_data["title"]
    if "description" in update_data:
        task["description"] = update_data["description"]
    if "completed" in update_data:
        task["completed"] = update_data["completed"]
    task["updated_at"] = datetime.utcnow()
    
    # Log status change if it occurred
    if "completed" in update_data and old_status != task["completed"]:
        activity = {
            "id": store.next_activity_id,
            "task_id": task_id,
            "old_status": old_status,
            "new_status": task["completed"],
            "timestamp": datetime.utcnow(),
            "action": "status_change"
        }
        store.next_activity_id += 1
        store.activity_logs[task_id].append(activity)
    
    return TaskResponse(**task)

@router.delete("/api/tasks/{task_id}/", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    current_user = Depends(get_current_user)
):
    task = store.tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Delete task and its activity logs
    del store.tasks[task_id]
    if task_id in store.activity_logs:
        del store.activity_logs[task_id]
    
    return None

# Explicit domain action:
# Separating "complete" from generic updates makes task completion
# an intentional business operation and simplifies client usage.
@router.put("/api/tasks/{task_id}/complete/", response_model=TaskResponse)
def complete_task(
    task_id: int,
    current_user = Depends(get_current_user)
):
    task = store.tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    old_status = task["completed"]
    task["completed"] = True
    task["updated_at"] = datetime.utcnow()
    
    # Log activity
    activity = {
        "id": store.next_activity_id,
        "task_id": task_id,
        "old_status": old_status,
        "new_status": True,
        "timestamp": datetime.utcnow(),
        "action": "completed"
    }
    store.next_activity_id += 1
    store.activity_logs[task_id].append(activity)
    
    return TaskResponse(**task)

@router.get("/api/tasks/{task_id}/activity/", response_model=List[ActivityLogResponse])
def get_activity(
    task_id: int,
    current_user = Depends(get_current_user)
):
    task = store.tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Get activity logs for this task, sorted by timestamp descending (newest first)
    logs = store.activity_logs.get(task_id, [])
    logs_sorted = sorted(logs, key=lambda x: x["timestamp"], reverse=True)
    
    return [ActivityLogResponse(**log) for log in logs_sorted]
