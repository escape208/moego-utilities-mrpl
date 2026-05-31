import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import { Paper, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Dialog, DialogTitle, DialogContent } from "@mui/material";
import { Button } from "@mui/material";
import axios from "axios";
import { DataGrid } from '@mui/x-data-grid';
import { useState, useEffect, useMemo } from 'react';
// import { useLocation } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import BoardingMetricsTable from '../components/BoardingMetricsTable';
import MUICircularProgress from '../components/MUICircularProgress';

function BoardingSummaryPage() {
    document.title = "Boarding Summary";

    // const location = useLocation();
    // const reportSection = new URLSearchParams(location.search).get('section') || 'boarding';
    // const reportHeading = reportSection === 'daycare' ? 'Daycare Stats' : 'Boarding Stats';
    // const noDataMessage = reportSection === 'daycare'
    //     ? 'No daycare data available for the selected date range.'
    //     : 'No boarding data available for the selected date range.';
    const [totalAverage, setTotalAverage] = useState(0);
    const [sleepoverAverage, setSleepoverAverage] = useState(0);
    const [boardingData, setBoardingData] = useState({ start: "", total_in_house_dogs: 0, total_arriving_dogs: 0, total_departing_dogs: 0, total_overnight_sleepover_dogs: 0, total_overnight_dogs: 0 });
    const [alert, setAlert] = useState({ visible: false, status: '', message: '' });
    const [startDate, setStartDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [endDate, setEndDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [startPicker, setStartPicker] = useState(dayjs());
    const [endPicker, setEndPicker] = useState(dayjs().add(7, 'day'));
    const [loading, setLoading] = useState(false);


    function handleAlerts() {

        if (alert.visible) {
            return (
                <Snackbar open={alert.visible} autoHideDuration={6000} onClose={handleAlertClose}>
                    <Alert onClose={handleAlertClose} variant="filled" severity={alert.status} sx={{ width: '100%' }}>
                        {alert.message}
                    </Alert>
                </Snackbar>
            );
        }
    }

    const handleAlertClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setAlert({ ...alert, visible: false, status: 'error' });
    };

    const fetchData = async (start = null, end = null) => {
        try {
            setLoading(true);
            const url = `${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/daily_summary/`;
            const params = {};

            if (!start) {
                start = dayjs().format('YYYY-MM-DD');
                setStartDate(start);
                setStartPicker(dayjs());
            }

            if (!end) {
                end = dayjs().format('YYYY-MM-DD');
                setEndDate(end);
                setEndPicker(dayjs());
            }

            params.start = start;
            params.end = end;

            const resp = await axios.get(url, { params });
            console.debug("Response:");
            console.debug(resp.data);
            setBoardingData(resp.data && resp.data.boarding_data || []);
            setTotalAverage(resp.data && resp.data.boarding_data && resp.data.boarding_data.length > 0 ? (resp.data.boarding_data.reduce((sum, day) => sum + day.total_overnight_dogs, 0) / resp.data.boarding_data.length).toFixed(2) : 0);
            setSleepoverAverage(resp.data && resp.data.boarding_data && resp.data.boarding_data.length > 0 ? (resp.data.boarding_data.reduce((sum, day) => sum + day.total_overnight_sleepover_dogs, 0) / resp.data.boarding_data.length).toFixed(2) : 0);

        } catch (e) {
            console.error('Error fetching data', e);
            setAlert({ visible: true, status: 'error', message: 'Error fetching data.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {loading ? MUICircularProgress() : renderPage()}
        </>
    )

    function renderPage() {
        return (
            <>
                {handleAlerts()}
                <Grid container spacing={3}>
                    <Grid size={6}>
                        <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '175px' }}>
                            <Grid container spacing={1}>
                                <Grid size={12}>
                                    <Typography variant="h5" component="div" color="primary">
                                        Boarding Summary
                                    </Typography>
                                </Grid>
                                <Grid size={4}>
                                    Start Date
                                </Grid>
                                <Grid size={8}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            sx={{ width: 175 }}
                                            value={startPicker}
                                            onChange={(newVal) => setStartPicker(newVal)}
                                            slotProps={{
                                                textField: {
                                                    size: "small" // Makes the input smaller
                                                }
                                            }}
                                        />
                                    </LocalizationProvider>
                                </Grid>
                                <Grid size={4}>
                                    End Date
                                </Grid>
                                <Grid size={8}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            sx={{ width: 175 }}
                                            value={endPicker}
                                            onChange={(newVal) => setEndPicker(newVal)}
                                            slotProps={{
                                                textField: {
                                                    size: "small" // Makes the input smaller
                                                }
                                            }}
                                        />
                                    </LocalizationProvider>
                                </Grid>
                                <Grid size={12}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={async () => {
                                            const s = startPicker ? startPicker.format('YYYY-MM-DD') : null;
                                            const e = endPicker ? endPicker.format('YYYY-MM-DD') : null;
                                            setStartDate(s);
                                            setEndDate(e);
                                            await fetchData(s, e);
                                        }}
                                    >Go</Button>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                    <Grid size={3}>
                        <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', height: '250px' }}>
                            <Grid container spacing={1}>
                                <Grid size={12}>
                                    <Typography variant="h5" component="div" color="primary">
                                        Average Per Day
                                    </Typography>
                                </Grid>
                                <Grid size={12}>
                                    <Typography variant="body2" component="div" color="textSecondary">
                                        {!loading ? `Average between ${startPicker?.format('YYYY-MM-DD')} and ${endPicker?.format('YYYY-MM-DD')}.` : 'Loading...'}
                                    </Typography>
                                </Grid>
                                <Grid size={12}>
                                    <Typography variant="h2" component="div" color="primary">
                                        {totalAverage}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                    <Grid size={3}>
                        <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', height: '250px' }}>
                            <Grid container spacing={1}>
                                <Grid size={12}>
                                    <Typography variant="h5" component="div" color="primary">
                                        Sleepover Average Per Day
                                    </Typography>
                                </Grid>
                                <Grid size={12}>
                                    <Typography variant="body2" component="div" color="textSecondary">
                                        {!loading ? `Average between ${startPicker?.format('YYYY-MM-DD')} and ${endPicker?.format('YYYY-MM-DD')}.` : 'Loading...'}
                                    </Typography>
                                </Grid>
                                <Grid size={12}>
                                    <Typography variant="h2" component="div" color="primary">
                                        {sleepoverAverage}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                    <Grid size={12}>
                        <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '175px', cursor: 'pointer' }}>
                            {boardingData.length > 0 ? (
                                <BoardingMetricsTable data={boardingData} />
                            ) : (
                                <Typography>No data to display</Typography>
                            )}
                        </Paper>
                    </Grid>

                </Grid>
            </>
        );

    }
}

export default BoardingSummaryPage;