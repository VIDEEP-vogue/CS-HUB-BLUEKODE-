from typing import Literal, Optional
from pydantic import BaseModel, Field

Role = Literal["STUDENT", "COUNCIL", "HOUSE_INCHARGE", "TEACHER", "ADMIN"]
HouseCode = Literal["PRITHVI", "VAAYU", "AGNI", "AAKASH"]
Stream = Literal["SPORTS", "CULTURAL", "OUTSIDE"]
EventCategory = Literal["SPORTS", "CULTURAL"]
Decision = Literal["APPROVE", "REJECT"]


class LoginRequest(BaseModel):
    school_id: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class UserSummary(BaseModel):
    id: int
    school_id: str
    full_name: str
    role: Role
    current_house: Optional[HouseCode] = None


class LoginResponse(BaseModel):
    token: str
    user: UserSummary
    expires_at: str


class PointRuleCreate(BaseModel):
    year_id: int
    rule_name: str = Field(..., min_length=1)
    stream: Stream
    is_team: bool = False
    first_pts: int
    second_pts: int
    third_pts: int
    participation_pts: int = 0


class EventCreate(BaseModel):
    year_id: int
    rule_id: int
    title: str = Field(..., min_length=1)
    category: EventCategory
    discipline: str = Field(..., min_length=1)
    age_group: str = Field(..., min_length=1)
    is_team: bool = False
    event_date: str = Field(..., min_length=1)


class DraftEntryItem(BaseModel):
    student_id: int
    placement: Literal[1, 2, 3]
    team_group_id: Optional[int] = None


class DraftSubmission(BaseModel):
    entries: list[DraftEntryItem] = Field(..., min_length=1)


class ReviewDecisionRequest(BaseModel):
    decision: Decision
    note: Optional[str] = None