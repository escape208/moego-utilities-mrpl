#  C:\Users\theur\Documents\SourceCode\moego-utilities\server>py -m pytest ".\tests\test_metrics_route.py"
from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers import metrics_route
from app.schemas.daycare import DaycareBase
from app.schemas.boarding import BoardingBase

client = TestClient(app)


def make_sample_daycare() -> list[DaycareBase]:
    """Helper to produce a daycare booking that falls within 2026-02-21..25"""
    return [DaycareBase(
        booking_id="DC1",
        start_date=date(2026, 2, 21),
        lodgings="Play Area",
        pet_names=["Fido", "Spot"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="Jane Doe",
        services=["Enrichment Day Care"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=True,
        number_of_dogs=2
    ),
        DaycareBase(
        booking_id="DC2",
        start_date=date(2026, 2, 21),
        lodgings="SNP Crate 1",
        pet_names=["Sully"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="Bobby Smith",
        services=["Day-n-Play"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1)
    ]


def make_sample_boarding() -> list[BoardingBase]:
    return [BoardingBase(
        booking_id="BD1",
        start_date=date(2026, 2, 19),
        end_date=date(2026, 2, 20),
        lodgings="Kennel 1",
        pet_names=["Whiskers"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="John Smith",
        services=["Sleepover"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1),
        BoardingBase(
        booking_id="BD2",
        start_date=date(2026, 2, 20),
        end_date=date(2026, 2, 28),
        lodgings="Kennel 1",
        pet_names=["Whiskers"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="John Smith",
        services=["Sleepover"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1),
        BoardingBase(
        booking_id="BD3",
        start_date=date(2026, 2, 22),
        end_date=date(2026, 2, 24),
        lodgings="Kennel 1",
        pet_names=["Whiskers"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="John Smith",
        services=["Sleepover"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1),
        BoardingBase(
        booking_id="BD4",
        start_date=date(2026, 2, 21),
        end_date=date(2026, 2, 23),
        lodgings="Kennel 1",
        pet_names=["Whiskers"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="John Smith",
        services=["Stay-n-Play"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1),
        BoardingBase(
        booking_id="BD5",
        start_date=date(2026, 2, 24),
        end_date=date(2026, 2, 26),
        lodgings="Kennel 1",
        pet_names=["Whiskers"],
        check_in_datetime=None,
        check_out_datetime=None,
        client_name="John Smith",
        services=["Stay-n-Play"],
        add_ons=[],
        service_charges=None,
        status="Finished",
        payment_status="Paid",
        is_employee_booking=False,
        number_of_dogs=1)]


def test_convert_to_date_success():
    assert metrics_route.convert_to_date("02/15/2026") == date(2026, 2, 15)


def test_convert_to_date_invalid():
    with pytest.raises(ValueError):
        metrics_route.convert_to_date("2026-02-15")


def test_getdaycare_between_dates():
    entries = make_sample_daycare()
    # an entry outside of range
    # DaycareBase(**make_sample_daycare().model_dump(exclude={"start_date"}),
    #             start_date=date(2026, 1, 1))

    # entries = make_sample_daycare()

    result = metrics_route.get_daycare_between_dates(
        start=date(2026, 2, 19),
        end=date(2026, 2, 21),
        daycare_data=entries,
    )
    assert len(result) == 2
    assert result[0].booking_id == "DC1"
    assert result[1].booking_id == "DC2"


def test_getboarding_between_dates():
    entries = make_sample_boarding()

    result = metrics_route.get_boarding_between_dates(
        start=date(2026, 2, 21),
        end=date(2026, 2, 23),
        boarding_data=entries,
    )
    assert len(result) == 3
    assert result[0].booking_id == "BD2"
    assert result[1].booking_id == "BD3"
    assert result[2].booking_id == "BD4"


def test_metrics_endpoint(monkeypatch):
    """Call the /metrics endpoint with monkeypatched data producers."""
    monkeypatch.setattr(metrics_route, 'get_daycare_data',
                        lambda: make_sample_daycare())
    monkeypatch.setattr(metrics_route, 'get_boarding_data',
                        lambda: make_sample_boarding())

    response = client.get(
        "/metrics/?start=2026-02-21&end=2026-02-23"
    )
    assert response.status_code == 200
    body = response.json()

    # boarding metrics
    bd_metrics = body['boarding_metrics']
    assert bd_metrics['total_dogs'] == 5
    assert bd_metrics['total_employee_dogs'] == 0
    assert bd_metrics['total_sleepover_dogs'] == 3
    assert bd_metrics['total_stay_n_play_dogs'] == 2
    assert bd_metrics['average_dogs_per_weekday'] == 0.0

    # daycare metrics
    dc_metrics = body['daycare_metrics']
    assert dc_metrics['total_dogs'] == 3
    assert dc_metrics['total_employee_dogs'] == 2
    assert dc_metrics['total_enrichment_daycare_dogs'] == 2
    assert dc_metrics['total_day_n_play_dogs'] == 1
    assert dc_metrics['average_dogs_per_weekday'] == 0.0

    # appointments lists should contain our entries
    assert len(body['boarding_appointments']) == 3
    assert len(body['daycare_appointments']) == 2
    assert body['boarding_appointments'][0]['booking_id'] == "BD2"
    assert body['boarding_appointments'][1]['booking_id'] == "BD3"
    assert body['boarding_appointments'][2]['booking_id'] == "BD4"
    assert body['daycare_appointments'][0]['booking_id'] == "DC1"
    assert body['daycare_appointments'][1]['booking_id'] == "DC2"
