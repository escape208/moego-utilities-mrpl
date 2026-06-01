import logging
import json
from fastapi import status, HTTPException, APIRouter
from datetime import date, datetime
from app.schemas.boarding import BoardingBase
from app.schemas.daycare import DaycareBase
from app.schemas.metrics import BoardingMetricsBase
from app.schemas.metrics import DaycareMetricsBase
from app.schemas.metrics import MetricsOutput

router = APIRouter(
    prefix="/metrics",
    tags=['Metrics']
)


def convert_to_date(date_str) -> date:
    """
    Convert a date string in mm/dd/yyyy format to a datetime.date object.

    Args:
        date_str (str): Date string in mm/dd/yyyy format.

    Returns:
        datetime.date: Converted date object.

    Raises:
        ValueError: If the date string is invalid or in the wrong format.
    """
    try:
        # Parse the string into a datetime object
        parsed_date = datetime.strptime(date_str, "%m/%d/%Y")
        return parsed_date.date()  # Extract only the date part
    except ValueError:
        raise ValueError("Invalid date format. Please use mm/dd/yyyy.")


def get_daycare_data() -> list[DaycareBase]:
    with open('./app/data/daycare-data-file.json', 'r') as f:
        daycare_data = json.load(f)

        return_list = []

        for entry in daycare_data:
            if entry['Status'] == 'Cancelled' or entry['Status'] == 'No-show':
                # logging.debug(
                #     f"Skipping cancelled booking with ID {entry['Booking ID']}")
                continue

            if 'Check-in datetime' in entry and entry['Check-in datetime'] != '':
                entry['Check-in datetime'] = datetime.strptime(
                    entry['Check-in datetime'], "%m/%d/%Y %H:%M %p")
            else:
                entry['Check-in datetime'] = None

            if 'Check-out datetime' in entry and entry['Check-out datetime'] != '':
                entry['Check-out datetime'] = datetime.strptime(
                    entry['Check-out datetime'], "%m/%d/%Y %H:%M %p")
            else:
                entry['Check-out datetime'] = None

            # Determine if booking is for an employee:
            for service in entry['Services'].split(",") if entry['Services'] else []:
                if "employee" in service.lower():
                    entry['is_employee_booking'] = True
                    break

            temp_daycare_entry = DaycareBase(
                booking_id=entry['Booking ID'],
                start_date=convert_to_date(entry['Start date']),
                lodgings=entry['Lodgings/Areas'],
                pet_names=entry['Pet name'].split(
                    ",") if entry['Pet name'] else [],
                check_in_datetime=entry['Check-in datetime'],
                check_out_datetime=entry['Check-out datetime'],
                client_name=entry['Client name'],
                services=entry['Services'].split(
                    ",") if entry['Services'] else [],
                add_ons=entry['Add-ons'].split(
                    ",") if entry['Add-ons'] else [],
                service_charges=entry['Service charges'],
                status=entry['Status'],
                payment_status=entry['Payment status'],
                number_of_dogs=entry['Pet name'].count(
                    ",") + 1 if entry['Pet name'] else 0,
                is_employee_booking=entry.get('is_employee_booking', False)
            )

            return_list.append(temp_daycare_entry)
    return return_list


def get_boarding_data() -> list[BoardingBase]:
    with open('./app/data/boarding-data-file.json', 'r') as f:
        boarding_data = json.load(f)

        return_list = []

        for entry in boarding_data:
            if entry['Status'] == 'Cancelled' or entry['Status'] == 'No-show':
                # logging.debug(
                #     f"Skipping cancelled booking with ID {entry['Booking ID']}")
                continue

            if 'Check-in datetime' in entry and entry['Check-in datetime'] != '':
                entry['Check-in datetime'] = datetime.strptime(
                    entry['Check-in datetime'], "%m/%d/%Y %H:%M %p")
            else:
                entry['Check-in datetime'] = None

            if 'Check-out datetime' in entry and entry['Check-out datetime'] != '':
                entry['Check-out datetime'] = datetime.strptime(
                    entry['Check-out datetime'], "%m/%d/%Y %H:%M %p")
            else:
                entry['Check-out datetime'] = None

            # Determine if booking is for an employee:
            for service in entry['Services'].split(",") if entry['Services'] else []:
                if "employee" in service.lower():
                    entry['is_employee_booking'] = True
                    break

            temp_boarding_entry = BoardingBase(
                booking_id=entry['Booking ID'],
                start_date=convert_to_date(entry['Start date']),
                end_date=convert_to_date(entry['End date']),
                lodgings=entry['Lodgings'],
                pet_names=entry['Pet name'].split(
                    ",") if entry['Pet name'] else [],
                check_in_datetime=entry['Check-in datetime'],
                check_out_datetime=entry['Check-out datetime'],
                client_name=entry['Client name'],
                services=entry['Services'].split(
                    ",") if entry['Services'] else [],
                add_ons=entry['Add-ons'].split(
                    ",") if entry['Add-ons'] else [],
                service_charges=entry['Service charges'],
                status=entry['Status'],
                payment_status=entry['Payment status'],
                number_of_dogs=entry['Pet name'].count(
                    ",") + 1 if entry['Pet name'] else 0,
                is_employee_booking=entry.get('is_employee_booking', False)
            )

            return_list.append(temp_boarding_entry)
    return return_list


def get_boarding_between_dates(start: date, end: date, boarding_data: list[BoardingBase]) -> list[BoardingBase]:
    return_list = []
    for entry in boarding_data:
        if (entry.start_date >= start and entry.start_date <= end) or \
            (entry.end_date >= start and entry.end_date <= end) or \
                (entry.start_date <= start and entry.end_date >= end):
            return_list.append(entry)

    return return_list


def get_daycare_between_dates(start: date, end: date, daycare_data: list[DaycareBase]) -> list[DaycareBase]:
    return_list = []
    for entry in daycare_data:
        if (entry.start_date >= start and entry.start_date <= end):
            return_list.append(entry)

    return return_list


def get_boarding_metrics(start: date, end: date) -> BoardingMetricsBase:

    if end < start:
        raise HTTPException(
            status_code=400, detail="End date must be greater than or equal to start date")

    boarding_data = get_boarding_data()
    filtered_boarding = get_boarding_between_dates(
        start=start, end=end, boarding_data=boarding_data)
    # Add 1 to include both start and end dates
    num_days_in_range = (end - start).days + 1

    if start == end:
        num_days_in_range = 1

    total_dogs = 0
    overnight_dogs_tracker = []
    total_employee_dogs = 0
    total_classic = 0
    total_presidential = 0
    total_training_retreat = 0
    total_in_house_dogs = 0
    total_arriving_dogs = 0
    total_arriving_classic_dogs = 0
    total_arriving_training_retreat_dogs = 0
    total_arriving_presidential_dogs = 0
    total_departing_dogs = 0
    total_departing_classic_dogs = 0
    total_departing_presidential_dogs = 0
    total_departing_training_retreat_dogs = 0
    total_overnight_classic_dogs = 0
    total_overnight_presidential_dogs = 0
    total_overnight_training_retreat_dogs = 0
    total_overnight_dogs = 0

    for entry in filtered_boarding:
        num_days_in_filter = 0
        temp_start = start
        temp_end = end

        if entry.start_date < start:
            total_in_house_dogs += entry.number_of_dogs
            if entry.services:
                for service in entry.services:
                    if "presidential" in service.lower():
                        total_overnight_presidential_dogs += entry.number_of_dogs
                        break
                    if "classic" in service.lower():
                        total_overnight_classic_dogs += entry.number_of_dogs
                        break
                    if "training retreat" in service.lower():
                        total_overnight_training_retreat_dogs += entry.number_of_dogs
                        break

        if entry.start_date >= start:
            total_arriving_dogs += entry.number_of_dogs
            if entry.services:
                for service in entry.services:
                    if "presidential" in service.lower():
                        total_overnight_presidential_dogs += entry.number_of_dogs
                        total_arriving_presidential_dogs += entry.number_of_dogs
                        break
                    if "classic" in service.lower():
                        total_overnight_classic_dogs += entry.number_of_dogs
                        total_arriving_classic_dogs += entry.number_of_dogs
                        break
                    if "training retreat" in service.lower():
                        total_overnight_training_retreat_dogs += entry.number_of_dogs
                        total_arriving_training_retreat_dogs += entry.number_of_dogs
                        break

        if entry.end_date <= end:
            total_departing_dogs += entry.number_of_dogs
            if entry.services:
                for service in entry.services:
                    if "presidential" in service.lower():
                        total_departing_presidential_dogs += entry.number_of_dogs
                        total_overnight_presidential_dogs -= entry.number_of_dogs
                        break
                    if "classic" in service.lower():
                        total_departing_classic_dogs += entry.number_of_dogs
                        total_overnight_classic_dogs -= entry.number_of_dogs
                        break
                    if "training retreat" in service.lower():
                        total_departing_training_retreat_dogs += entry.number_of_dogs
                        total_overnight_training_retreat_dogs -= entry.number_of_dogs
                        break

        if entry.start_date > temp_start:
            logging.debug(
                f"Adjusting temp_start from {temp_start} to {entry.start_date} for booking ID {entry.booking_id}")
            temp_start = entry.start_date

        if entry.end_date < end:
            logging.debug(
                f"Adjusting temp_end from {temp_end} to {entry.end_date} for booking ID {entry.booking_id}")
            temp_end = entry.end_date

        num_days_in_filter = (temp_end - temp_start).days
        if temp_end == temp_start:
            # If the boarding is only for one day, we should count it as 1 day, not 0
            num_days_in_filter = 1
        logging.debug(
            f"Booking ID {entry.booking_id} has {num_days_in_filter} days in filter range")

        if entry.end_date > start:
            daily_overnight_dogs = 0
            if entry.end_date == end:
                num_days_to_calculate_average = (
                    temp_end - temp_start).days
                logging.debug(
                    f"Booking ID {entry.booking_id} number_of_dogs: {entry.number_of_dogs}, num_days_in_filter: {num_days_to_calculate_average}, start_date={entry.start_date}, end_date={entry.end_date}, temp_start={temp_start}, temp_end={temp_end}")

                daily_overnight_dogs += entry.number_of_dogs * num_days_to_calculate_average

                logging.debug(f"daily_overnight_dogs: {daily_overnight_dogs}")
            else:
                num_days_to_calculate_average = (
                    temp_end - temp_start).days + 1
                logging.debug(
                    f"Booking ID {entry.booking_id} number_of_dogs: {entry.number_of_dogs}, num_days_in_filter: {num_days_to_calculate_average}, start_date={entry.start_date}, end_date={entry.end_date}, temp_start={temp_start}, temp_end={temp_end}")
                daily_overnight_dogs += entry.number_of_dogs * num_days_to_calculate_average
                logging.debug(f"daily_overnight_dogs: {daily_overnight_dogs}")

            overnight_dogs_tracker.append(daily_overnight_dogs)

        total_dogs += entry.number_of_dogs * num_days_in_filter

        if entry.is_employee_booking:
            total_employee_dogs += entry.number_of_dogs * num_days_in_filter

        if entry.services:
            for service in entry.services:
                if "classic" in service.lower():
                    total_classic += entry.number_of_dogs * num_days_in_filter
                    break

        if entry.services:
            for service in entry.services:
                if "presidential" in service.lower():
                    total_presidential += entry.number_of_dogs * num_days_in_filter
                    break

        if entry.services:
            for service in entry.services:
                if "training retreat" in service.lower():
                    total_training_retreat += entry.number_of_dogs * num_days_in_filter
                    break

    total_overnight_dogs = total_in_house_dogs + \
        total_arriving_dogs - total_departing_dogs

    logging.debug(
        f"Calculating average dogs per day with overnight_dogs_tracker={overnight_dogs_tracker} and num_days_in_range={num_days_in_range}")
    average_dogs_per_day = round(sum(overnight_dogs_tracker) /
                                 num_days_in_range if num_days_in_range > 0 else 0, 2)
    logging.debug(
        f"Calculated average_dogs_per_day={sum(overnight_dogs_tracker)} / {num_days_in_range} = {average_dogs_per_day}")

    return BoardingMetricsBase(
        start_date=start,
        end_date=end,
        total_dogs=total_dogs,
        total_employee_dogs=total_employee_dogs,
        total_classic_dogs=total_classic,
        total_presidential_dogs=total_presidential,
        total_training_retreat_dogs=total_training_retreat,
        total_in_house_dogs=total_in_house_dogs,
        total_arriving_dogs=total_arriving_dogs,
        total_arriving_classic_dogs=total_arriving_classic_dogs,
        total_arriving_presidential_dogs=total_arriving_presidential_dogs,
        total_arriving_training_retreat_dogs=total_arriving_training_retreat_dogs,
        total_departing_dogs=total_departing_dogs,
        total_departing_classic_dogs=total_departing_classic_dogs,
        total_departing_presidential_dogs=total_departing_presidential_dogs,
        total_departing_training_retreat_dogs=total_departing_training_retreat_dogs,
        total_overnight_dogs=total_overnight_dogs,
        total_overnight_classic_dogs=total_overnight_classic_dogs,
        total_overnight_presidential_dogs=total_overnight_presidential_dogs,
        total_overnight_training_retreat_dogs=total_overnight_training_retreat_dogs,
        average_dogs_per_day=average_dogs_per_day
    )


def get_daycare_metrics(start: date, end: date) -> DaycareMetricsBase:
    daycare_data = get_daycare_data()
    filtered_daycare = get_daycare_between_dates(
        start=start, end=end, daycare_data=daycare_data)

    total_dogs = sum(entry.number_of_dogs for entry in filtered_daycare)
    total_employee_dogs = sum(
        entry.number_of_dogs for entry in filtered_daycare if entry.is_employee_booking)
    total_full_day_dogs = 0
    total_half_day_dogs = 0
    total_day_train_dogs = 0
    total_unknown_daycare_dogs = 0

    for entry in filtered_daycare:
        if entry.services:
            for service in entry.services:
                if "full day" in service.lower():
                    total_full_day_dogs += entry.number_of_dogs
                    break
                elif "half day" in service.lower():
                    total_half_day_dogs += entry.number_of_dogs
                    break
                elif "day train" in service.lower():
                    total_day_train_dogs += entry.number_of_dogs
                    break
                else:
                    total_unknown_daycare_dogs += entry.number_of_dogs
                    break
        if not entry.services:
            total_unknown_daycare_dogs += entry.number_of_dogs

    return DaycareMetricsBase(
        start_date=start,
        total_dogs=total_dogs,
        total_employee_dogs=total_employee_dogs,
        total_full_day_dogs=total_full_day_dogs,
        total_half_day_dogs=total_half_day_dogs,
        total_day_train_dogs=total_day_train_dogs,
        total_unknown_daycare_dogs=total_unknown_daycare_dogs
    )


@router.get("/",
            status_code=status.HTTP_200_OK,
            summary="Get Metrics",
            description="Returns metrics for day care and boarding data.")
async def get_metrics(start: date, end: date) -> MetricsOutput:
    logging.debug(f'called')

    try:
        boarding_data = get_boarding_data()
        filtered_boarding = get_boarding_between_dates(
            start=start, end=end, boarding_data=boarding_data)

        filtered_daycare = get_daycare_between_dates(
            start=start, end=end, daycare_data=get_daycare_data())

        boarding_metrics = get_boarding_metrics(start=start, end=end)
        daycare_metrics = get_daycare_metrics(start=start, end=end)

        metrics_base = MetricsOutput(
            boarding_metrics=boarding_metrics,
            daycare_metrics=daycare_metrics,
            boarding_appointments=filtered_boarding,
            daycare_appointments=filtered_daycare
        )

        return metrics_base

    except Exception as e:
        logging.error(f"Error in get_metrics: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
