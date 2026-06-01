import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';
import dayjs from 'dayjs';

function BoardingMetricsTable({ data }) {

    console.debug("Rendering BoardingMetricsTable with data:");
    console.debug(data);

    const columns = useMemo(() => [
        {
            headerName: 'Date',
            field: 'start_date',
            headerClassName: 'table--column--header',
            type: 'string',
            width: 175,
            sortable: true,
            valueFormatter: (params) => dayjs(params).format('ddd MMM D, YYYY'),
        },
        {
            headerName: 'In-House',
            field: 'total_in_house_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 100
        },
        {
            headerName: 'Arriving',
            field: 'total_arriving_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 100
        },
        {
            headerName: 'Departing',
            field: 'total_departing_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 100
        },
        {
            headerName: 'Overnight Classic',
            field: 'total_overnight_classic_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 125
        },
        {
            headerName: 'Overnight Presidential',
            field: 'total_overnight_presidential_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 150
        },
        {
            headerName: 'Overnight Training Retreat',
            field: 'total_overnight_training_retreat_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 150
        },
        {
            headerName: 'Total Overnight',
            field: 'total_overnight_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 125
        }
    ], []);

    return (
        <div style={{ height: 600, width: '100%' }}>
            {/* attendance aggregated into the grid */}
            <DataGrid
                showToolbar
                disableColumnFilter={false}
                rowSelection={false}
                rows={data}
                getRowId={(row) => row['start_date']}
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

export default BoardingMetricsTable;