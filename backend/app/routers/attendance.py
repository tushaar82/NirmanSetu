"""Attendance router for worker attendance tracking."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/attendance", tags=["attendance"])
firebase = FirebaseService()


@router.get("/projects/{project_id}")
async def get_attendance_grid(
    project_id: str,
    month: str = Query(..., description="YYYY-MM format"),
    site_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get attendance grid for a project/month."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [
        ("projectId", "==", project_id),
        ("month", "==", month)
    ]
    if company_id:
        filters.append(("companyId", "==", company_id))
    if site_id:
        filters.append(("siteId", "==", site_id))
    
    docs = firebase.query_documents("attendance_records", filters)
    
    return ApiResponse(
        success=True,
        message="Attendance grid retrieved",
        data=docs
    )


@router.get("/workers/{worker_id}")
async def get_worker_attendance(
    worker_id: str,
    month: str = Query(..., description="YYYY-MM format"),
    current_user: dict = Depends(get_current_user)
):
    """Get attendance records for a worker."""
    filters = [
        ("workerId", "==", worker_id),
        ("month", "==", month)
    ]
    
    docs = firebase.query_documents("attendance_records", filters)
    
    return ApiResponse(
        success=True,
        message="Worker attendance retrieved",
        data=docs
    )


@router.put("/bulk")
async def save_attendance_bulk(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Save bulk attendance updates."""
    records = data.get("records", [])
    
    for record in records:
        record_data = {
            **record,
            "updatedBy": current_user["uid"],
            "updatedAt": datetime.now().isoformat()
        }
        # Update or create attendance record
        doc_id = f"{record['workerId']}_{record['date']}"
        firebase.create_document("attendance_records", record_data, doc_id)
    
    return ApiResponse(
        success=True,
        message=f"{len(records)} attendance records updated"
    )


@router.post("/workers/{worker_id}")
async def update_attendance(
    worker_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update single attendance record."""
    date = data.get("date")
    doc_id = f"{worker_id}_{date}"
    
    attendance_data = {
        "workerId": worker_id,
        "date": date,
        "status": data.get("status"),
        "hoursWorked": data.get("hoursWorked"),
        "overtimeHours": data.get("overtimeHours"),
        "siteId": data.get("siteId"),
        "updatedBy": current_user["uid"],
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.create_document("attendance_records", attendance_data, doc_id)
    
    return ApiResponse(
        success=True,
        message="Attendance record updated",
        data=attendance_data
    )


@router.get("/projects/{project_id}/summary")
async def get_attendance_summary(
    project_id: str,
    month: str = Query(..., description="YYYY-MM format"),
    current_user: dict = Depends(get_current_user)
):
    """Get attendance summary for project."""
    filters = [
        ("projectId", "==", project_id),
        ("month", "==", month)
    ]
    
    docs = firebase.query_documents("attendance_records", filters)
    
    total_workers = len(set(d.get("workerId") for d in docs))
    total_present = sum(1 for d in docs if d.get("status") == "present")
    total_absent = sum(1 for d in docs if d.get("status") == "absent")
    total_half_day = sum(1 for d in docs if d.get("status") == "half_day")
    total_overtime = sum(d.get("overtimeHours", 0) for d in docs)
    
    total_records = len(docs)
    avg_attendance = (total_present / total_records * 100) if total_records > 0 else 0
    
    return ApiResponse(
        success=True,
        message="Attendance summary retrieved",
        data={
            "totalWorkers": total_workers,
            "avgAttendance": round(avg_attendance, 2),
            "totalPresent": total_present,
            "totalAbsent": total_absent,
            "totalHalfDay": total_half_day,
            "totalOvertime": total_overtime
        }
    )