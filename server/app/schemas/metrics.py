from typing import Optional
import datetime
from pydantic import BaseModel
from app.schemas.boarding import BoardingBase
from app.schemas.daycare import DaycareBase


class BoardingMetricsBase(BaseModel):
    start_date: datetime.date
    end_date: datetime.date
    total_dogs: int
    total_employee_dogs: int
    total_classic_dogs: int
    total_presidential_dogs: int
    total_training_retreat_dogs: int
    total_in_house_dogs: int
    total_arriving_dogs: int
    total_arriving_classic_dogs: int
    total_arriving_presidential_dogs: int
    total_arriving_training_retreat_dogs: int
    total_departing_dogs: int
    total_departing_classic_dogs: int
    total_departing_presidential_dogs: int
    total_departing_training_retreat_dogs: int
    total_overnight_classic_dogs: int
    total_overnight_presidential_dogs: int
    total_overnight_training_retreat_dogs: int
    total_overnight_dogs: int
    average_dogs_per_day: float


class DaycareMetricsBase(BaseModel):
    start_date: datetime.date
    total_dogs: int
    total_employee_dogs: int
    total_full_day_dogs: int
    total_half_day_dogs: int
    total_day_train_dogs: int
    total_unknown_daycare_dogs: int


class MetricsOutput(BaseModel):
    boarding_metrics: BoardingMetricsBase
    daycare_metrics: DaycareMetricsBase
    boarding_appointments: Optional[list[BoardingBase]] = None
    daycare_appointments: Optional[list[DaycareBase]] = None
