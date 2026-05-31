from typing import Optional
import datetime
from pydantic import BaseModel


class BoardingBase(BaseModel):
    booking_id: str
    start_date: datetime.date
    end_date: datetime.date
    lodgings: str
    pet_names: list[str]
    check_in_datetime: Optional[datetime.datetime] = None
    check_out_datetime: Optional[datetime.datetime] = None
    client_name: str
    services: Optional[list[str]] = []
    add_ons: Optional[list[str]] = []
    service_charges: Optional[str] = None
    status: str
    payment_status: str
    is_employee_booking: bool = False
    number_of_dogs: int
