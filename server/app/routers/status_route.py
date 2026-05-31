import os

from fastapi import status, HTTPException, APIRouter
from ..schemas.status import StatusOutput
import logging
from datetime import datetime

router = APIRouter(
    prefix="/status",
    tags=['Status']
)


@router.get("/",
            status_code=status.HTTP_200_OK,
            summary="API Status",
            description="Gets the status of the API")
async def get_status():
    logging.debug('called')

    try:
        request_start = datetime.now()

        day_care_file = './app/data/daycare-data-file.json'
        day_care_file_exists = os.path.exists(day_care_file)
        day_care_file_last_modified = datetime.fromtimestamp(
            os.path.getmtime(day_care_file)) if day_care_file_exists else None
        boarding_file = './app/data/boarding-data-file.json'
        boarding_file_exists = os.path.exists(boarding_file)
        boarding_file_last_modified = datetime.fromtimestamp(
            os.path.getmtime(boarding_file)) if boarding_file_exists else None

        request_duration = (
            datetime.now() - request_start).total_seconds() * 1000

        return_data = StatusOutput(
            request_start=request_start,
            request_end=datetime.now(),
            request_duration=request_duration,
            day_care_file_exists=day_care_file_exists,
            day_care_file_last_modified=day_care_file_last_modified,
            boarding_file_exists=boarding_file_exists,
            boarding_file_last_modified=boarding_file_last_modified,
            health_status="OK")

    except Exception as e:
        logging.error(f"Error in get_status: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

    return return_data
