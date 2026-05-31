from datetime import date
from typing import Optional
import datetime
from pydantic import BaseModel


class StatusBase(BaseModel):
    pass


class StatusInput(StatusBase):
    pass


class StatusOutput(StatusBase):
    request_start: datetime.datetime
    request_end: datetime.datetime
    request_duration: float
    health_status: str
    day_care_file_exists: bool = False
    day_care_file_last_modified: Optional[datetime.datetime] = None
    boarding_file_exists: bool = False
    boarding_file_last_modified: Optional[datetime.datetime] = None
