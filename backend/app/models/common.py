"""Common models used across the application."""
from typing import Generic, TypeVar, Optional, List
from pydantic import BaseModel, Field
from datetime import datetime


class Address(BaseModel):
    """Address model."""
    street: str
    city: str
    state: str
    pincode: str
    country: str = "India"
    latitude: Optional[float] = None
    longitude: Optional[float] = None


T = TypeVar('T')


class ApiResponse(BaseModel, Generic[T]):
    """Standard API response wrapper."""
    success: bool = True
    data: T
    message: Optional[str] = None


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response wrapper."""
    items: List[T]
    total: int
    page: int
    per_page: int
    total_pages: int


class TimestampMixin(BaseModel):
    """Mixin for timestamp fields."""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None


class DashboardStats(BaseModel):
    """Dashboard statistics."""
    total_projects: int = 0
    active_projects: int = 0
    total_workers: int = 0
    active_contractors: int = 0
    compliance_score: float = 0.0
    pending_compliances: int = 0
    upcoming_deadlines: int = 0


class UpcomingDeadline(BaseModel):
    """Upcoming deadline item."""
    id: str
    title: str
    due_date: datetime
    type: str
    project_id: Optional[str] = None
    project_name: Optional[str] = None
    status: str = "pending"


class RecentActivity(BaseModel):
    """Recent activity item."""
    id: str
    type: str
    description: str
    timestamp: datetime
    user_id: Optional[str] = None
    user_name: Optional[str] = None
    project_id: Optional[str] = None