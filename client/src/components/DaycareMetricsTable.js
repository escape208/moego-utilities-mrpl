import { DataGrid } from '@mui/x-data-grid';
import { useMemo } from 'react';
import dayjs from 'dayjs';

function DaycareMetricsTable({ data }) {

    console.debug("Rendering DaycareMetricsTable with data:");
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
            headerName: 'Employee Dogs',
            field: 'total_employee_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 125
        },
        {
            headerName: 'Full Day Care dogs',
            field: 'total_full_day_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 150
        },
        {
            headerName: 'Half Day Care dogs',
            field: 'total_half_day_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 150
        },
        {
            headerName: 'Day Train Dogs',
            field: 'total_day_train_dogs',
            headerClassName: 'table--column--header',
            type: 'number',
            width: 125
        },
        {
            headerName: "Unknown",
            field: "total_unknown_daycare_dogs",
            headerClassName: 'table--column--header',
            type: 'number',
            width: 100
        },
        {
            headerName: "Total",
            field: "total_dogs",
            headerClassName: 'table--column--header',
            type: 'number',
            width: 100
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

export default DaycareMetricsTable;