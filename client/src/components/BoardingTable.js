import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';

function BoardingTable({ data }) {

    console.debug("Rendering BoardingTable with data:");
    console.debug(data);

    const columns = useMemo(() => [
        {
            headerName: 'Booking ID',
            field: 'booking_id',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 100,
            sortable: true
        },
        {
            headerName: 'Start Date',
            field: 'start_date',
            headerClassName: 'table--column--header',
            type: 'string',
        },
        {
            headerName: 'Pet names',
            field: 'pet_names',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 175
        },
        {
            headerName: 'Client name',
            field: 'client_name',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 150,
        },
        {
            headerName: 'Services',
            field: 'services',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 200,
        },
        {
            headerName: 'Status',
            field: 'status',
            headerClassName: 'table--column--header',
            type: 'string',
        },
        {
            headerName: '# of Dogs',
            field: 'number_of_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 80,
        },
        {
            headerName: 'Lodgings/Areas',
            field: 'lodgings',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 200,
        },
        {
            headerName: 'Check-in datetime',
            field: 'check_in_datetime',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 175
        },
        {
            headerName: 'Check-out datetime',
            field: 'check_out_datetime',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 175
        }
    ], []);

    return (
        <div style={{ height: 750, width: '100%' }}>
            {/* attendance aggregated into the grid */}
            <DataGrid
                showToolbar
                disableColumnFilter={false}
                rowSelection={false}
                rows={data}
                getRowId={(row) => row['booking_id']}
                columns={columns}
                initialState={{
                    pagination: {
                        paginationModel: { page: 0, pageSize: 25 },
                    },
                }}
                pageSizeOptions={[10, 25, 50, 100]}
                disableRowSelectionOnClick
                slotProps={{
                    toolbar: {
                        csvOptions: {
                            allColumns: true,
                        },
                    },
                }}
            />
        </div>
    );
}

export default BoardingTable;