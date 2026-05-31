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
    total_sleepover_dogs: int
    total_stay_n_play_dogs: int
    total_in_house_dogs: int
    total_arriving_dogs: int
    total_arriving_sleepover_dogs: int
    total_arriving_stay_n_play_dogs: int
    total_departing_dogs: int
    total_departing_sleepover_dogs: int
    total_departing_stay_n_play_dogs: int
    total_overnight_sleepover_dogs: int
    total_overnight_stay_n_play_dogs: int
    total_overnight_dogs: int
    average_dogs_per_day: float


class DaycareMetricsBase(BaseModel):
    start_date: datetime.date
    total_dogs: int
    total_employee_dogs: int
    total_enrichment_daycare_dogs: int
    total_day_n_play_dogs: int
    total_unknown_daycare_dogs: int


class MetricsOutput(BaseModel):
    boarding_metrics: BoardingMetricsBase
    daycare_metrics: DaycareMetricsBase
    boarding_appointments: Optional[list[BoardingBase]] = None
    daycare_appointments: Optional[list[DaycareBase]] = None
