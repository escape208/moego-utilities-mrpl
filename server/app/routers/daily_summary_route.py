from fastapi import status, HTTPException, APIRouter
import logging
from datetime import date, timedelta
from app.schemas.metrics import BoardingMetricsBase, DaycareMetricsBase
from app.routers.metrics_route import get_metrics

router = APIRouter(
    prefix="/daily_summary",
    tags=['Daily Summary']
)


@router.get("/",
            status_code=status.HTTP_200_OK,
            summary="Get daily summary",
            description="Returns a daily summary of day care and boarding data.")
async def get_daily_summary(start: date, end: date):
    logging.debug(f'called')

    try:
        if end < start:
            raise HTTPException(
                status_code=400, detail="End date must be greater than or equal to start date")

        boarding_data: list[BoardingMetricsBase] = []
        daycare_data: list[DaycareMetricsBase] = []

        current = start
        while current <= end:
            # call metrics for the single day (start==end==current)
            metrics = await get_metrics(start=current, end=current)
            boarding_data.append(metrics.boarding_metrics)
            daycare_data.append(metrics.daycare_metrics)
            current = current + timedelta(days=1)

        return {"boarding_data": boarding_data, "daycare_data": daycare_data}

    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error in get_daily_summary: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
