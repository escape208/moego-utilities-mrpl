import json
from fastapi import status, File, UploadFile, HTTPException, APIRouter, Form
import logging
import openpyxl

router = APIRouter(
    prefix="/manage_data",
    tags=['Manage Data']
)


@router.post("/",
             status_code=status.HTTP_200_OK,
             summary="Manage Data",
             description="Manages day care and boarding data in the data file.\nA form field `filetype` must be provided with value 'daycare' or 'boarding'.")
async def store_data(
    file: UploadFile = File(...),
    filetype: str = Form(...),
    replace_existing: bool = Form(...)
):
    logging.debug(f'called with filetype={filetype}')

    try:
        # validate filetype early
        filetype = filetype.lower()
        if filetype not in ("daycare", "boarding"):
            logging.error(f"Invalid filetype received: {filetype}")
            raise HTTPException(
                status_code=400, detail="Invalid filetype. Expected 'daycare' or 'boarding'.")

        wb = openpyxl.load_workbook(file.file, data_only=True)
        ws = wb.active

        if ws is None:
            logging.error("No active sheet found in the uploaded Excel file.")
            raise HTTPException(
                status_code=400, detail="Invalid Excel file: No active sheet found.")
        data = []
        headers = [cell.value for cell in ws[1]]  # First row as headers

        # Add header for # of dogs
        headers.append("# of Dogs")

        for row in ws.iter_rows(min_row=2, values_only=True):
            qtyOfDogs = 0

            dogs = []
            if filetype == "daycare":
                dogs = str(row[9]).split(",") if row[9] else []
            elif filetype == "boarding":
                dogs = str(row[11]).split(",") if row[11] else []
            else:
                logging.error(
                    f"Invalid filetype: {filetype}. Expected 'daycare' or 'boarding'.")
                raise HTTPException(
                    status_code=400, detail="Invalid filetype. Expected 'daycare' or 'boarding'.")

            if filetype == "boarding":
                temp_services = str(row[15])
                if row[15] == "" or row[15] is None:
                    logging.debug(
                        "No Services set, trying to determine from Lodgings")
                    if str(row[5]).lower().__contains__("(w)") > 0:
                        logging.debug(
                            "Set Services to Presidential based on Lodgings")
                        temp_services = "Presidential"

                    else:
                        logging.debug(
                            "Set Services to Classic based on Lodgings")
                        temp_services = "Classic"

            for dog in dogs:
                if dog.strip():
                    qtyOfDogs += 1

            rowTemp = row + (qtyOfDogs,)

            rowTemp = list(rowTemp)
            rowTemp[15] = temp_services if filetype == "boarding" else row[12]
            rowTemp = tuple(rowTemp)

            data.append(dict(zip(headers, rowTemp)))

        # Determine whether to replace or merge
        data_file_path = f'./app/data/{filetype}-data-file.json'

        if replace_existing:
            # Replace the entire file
            logging.debug("Replace mode: overwriting existing file")
            with open(data_file_path, 'w') as f:
                json.dump(data, f, indent=4)
            result_data = data
        else:
            # Merge mode: read existing, update/remove/add as needed
            logging.debug("Merge mode: updating existing file")
            existing_data = []
            try:
                with open(data_file_path, 'r') as f:
                    existing_data = json.load(f)
            except FileNotFoundError:
                logging.debug(
                    f"File {data_file_path} does not exist, treating as empty")
                existing_data = []

            # Create lookup maps by Booking ID
            existing_map = {item.get('Booking ID')
                                     : item for item in existing_data}
            new_map = {item.get('Booking ID'): item for item in data}

            # Start with existing data
            result_data = existing_data.copy()

            # Remove entries that no longer exist in new data
            # result_data = [item for item in result_data if item.get(
            #     'Booking ID') in new_map]

            # Update or add entries
            for booking_id, new_item in new_map.items():
                if booking_id in existing_map:
                    # Check if entry has changed
                    if existing_map[booking_id] != new_item:
                        logging.debug(
                            f"Updating entry with Booking ID: {booking_id}")
                        # Find and update the existing entry
                        for i, item in enumerate(result_data):
                            if item.get('Booking ID') == booking_id:
                                result_data[i] = new_item
                                break
                else:
                    # Add new entry
                    logging.debug(
                        f"Adding new entry with Booking ID: {booking_id}")
                    result_data.append(new_item)

            # Write merged data to file
            with open(data_file_path, 'w') as f:
                json.dump(result_data, f, indent=4)

    except Exception as e:
        logging.error(f"Error in store_data: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

    return result_data
