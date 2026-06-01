import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import { Paper, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Dialog, DialogTitle, DialogContent } from "@mui/material";
import { Button } from "@mui/material";
import { useFilePicker } from 'use-file-picker';
import {
    FileTypeValidator
} from 'use-file-picker/validators';
import axios from "axios";
import { DataGrid } from '@mui/x-data-grid';
import { useState, useEffect, useMemo } from 'react';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import MUICircularProgress from '@mui/material/CircularProgress';
import Checkbox from '@mui/material/Checkbox';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import DayCareTable from './DayCareTable';
import BoardingTable from './BoardingTable';

function Dashboard() {

    document.title = "MoeGo Utilities - Dashboard";

    const [dayCareData, setDayCareData] = useState({ total_dogs: 0, total_employee_dogs: 0, total_full_day_dogs: 0, total_half_day_dogs: 0, total_day_train_dogs: 0, total_unknown_daycare_dogs: 0 });
    const [boardingData, setBoardingData] = useState({ total_dogs: 0, total_employee_dogs: 0, total_classic_dogs: 0, total_presidential_dogs: 0, total_training_retreat_dogs: 0, total_overnight_dogs: 0, total_in_house_dogs: 0, total_arriving_dogs: 0, total_arriving_classic_dogs: 0, total_arriving_presidential_dogs: 0, total_arriving_training_retreat_dogs: 0, total_departing_dogs: 0, total_departing_classic_dogs: 0, total_departing_presidential_dogs: 0, total_departing_training_retreat_dogs: 0, total_overnight_classic_dogs: 0, total_overnight_presidential_dogs: 0, total_overnight_training_retreat_dogs: 0, average_dogs_per_day: 0 });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);
    const [statusLoading, setStatusLoading] = useState(true);
    const [startDate, setStartDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [startPicker, setStartPicker] = useState(dayjs());
    const [alert, setAlert] = useState({ visible: false, status: '', message: '' });
    const [dayCareAppointments, setDayCareAppointments] = useState([]);
    const [dayCareModalOpen, setDayCareModalOpen] = useState(false);
    const [boardingAppointments, setBoardingAppointments] = useState([]);
    const [boardingModalOpen, setBoardingModalOpen] = useState(false);
    const [overnightDogs, setOvernightDogs] = useState({ total_dogs: 0, total_employee_dogs: 0, total_classic_dogs: 0, total_presidential_dogs: 0, total_overnight_dogs: 0, total_in_house_dogs: 0, total_arriving_dogs: 0, total_arriving_classic_dogs: 0, total_arriving_presidential_dogs: 0, total_departing_dogs: 0, total_departing_classic_dogs: 0, total_departing_presidential_dogs: 0, total_overnight_classic_dogs: 0, total_overnight_presidential_dogs: 0, average_dogs_per_day: 0 });
    const [overnightDate, setOvernightDate] = useState();
    const [tomorrowDayCareDogs, setTomorrowDayCareDogs] = useState({ total_dogs: 0, total_employee_dogs: 0, total_full_day_dogs: 0, total_half_day_dogs: 0, total_day_train_dogs: 0, total_unknown_daycare_dogs: 0 });
    const [tomorrowDate, setTomorrowDate] = useState();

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

    const fetchStatus = async () => {
        try {
            setStatusLoading(true);
            const url = `${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/status/`;
            const resp = await axios.get(url);
            setStatus(resp.data);
            console.debug("Status response:");
            console.debug(resp.data);
        } catch (e) {
            console.error('Error fetching status', e);
            setStatus(null);
        } finally {
            setStatusLoading(false);
        }
    };

    const fetchOvernightDogs = async () => {
        try {
            const url = `${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/metrics/`;
            const start = dayjs().format('YYYY-MM-DD');
            const end = dayjs().format('YYYY-MM-DD');
            const params = { start: start, end: end };
            const resp = await axios.get(url, { params });
            console.debug("Overnight dogs response:");
            console.debug(resp.data);
            setOvernightDogs(resp.data.boarding_metrics);
            setOvernightDate(dayjs(end).format('MMM D, YYYY'));
        } catch (e) {
            console.error('Error fetching overnight dogs', e);
            setAlert({ visible: true, status: 'error', message: 'Error fetching overnight dogs data.' });
        }
    };

    const fetchTomorrowDayCareDogs = async () => {
        try {
            const url = `${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/metrics/`;
            const start = dayjs().add(1, 'day').format('YYYY-MM-DD');
            const end = dayjs().add(1, 'day').format('YYYY-MM-DD');
            const params = { start: start, end: end };
            const resp = await axios.get(url, { params });
            console.debug("Tomorrow day care dogs response:");
            console.debug(resp.data);
            setTomorrowDayCareDogs(resp.data.daycare_metrics);
            setTomorrowDate(dayjs(end).format('MMM D, YYYY'));
        } catch (e) {
            console.error('Error fetching tomorrow day care dogs', e);
            setAlert({ visible: true, status: 'error', message: 'Error fetching tomorrow day care dogs data.' });
        }
    };

    const fetchData = async (start = null) => {
        try {
            setLoading(true);
            const url = `${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/metrics/`;
            const params = {};

            if (!start) {
                start = dayjs().format('YYYY-MM-DD');
                setStartDate(start);
                setStartPicker(dayjs());
            }

            params.start = start;
            params.end = start;

            const resp = await axios.get(url, { params });
            console.log("Response:");
            console.log(resp.data);
            setDayCareData(resp.data.daycare_metrics);
            setBoardingData(resp.data.boarding_metrics);
            console.log("Day care appointments:");
            console.log(resp.data.daycare_appointments);
            setDayCareAppointments(resp.data.daycare_appointments || []);
            setBoardingAppointments(resp.data.boarding_appointments || []);

        } catch (e) {
            console.error('Error fetching data', e);
            setAlert({ visible: true, status: 'error', message: 'Error fetching data.' });
        } finally {
            setLoading(false);
        }
    };

    // Loads initial set of data on page load.
    useEffect(() => {
        fetchStatus();
        fetchOvernightDogs();
        fetchTomorrowDayCareDogs();
        fetchData(dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD'));

    }, []);

    return (
        <>
            {handleAlerts()}
            <Grid container spacing={3}>
                <Grid size={3}>
                    <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '250px' }}>
                        <Grid container spacing={1}>
                            <Grid size={12}>
                                <Typography variant="h5" component="div" color="primary">
                                    Date
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker
                                        sx={{ width: 150 }}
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
                            <Grid size={12}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={async () => {
                                        const s = startPicker ? startPicker.format('YYYY-MM-DD') : null;
                                        setStartDate(s);
                                        await fetchData(s);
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
                                    Overnight Tonight
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {overnightDate ? `Total overnight on ${overnightDate}.` : 'Loading...'}
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="body1" component="div">
                                    Classic: <b>{overnightDogs.total_overnight_classic_dogs}</b> <br />
                                    Presidential: <b>{overnightDogs.total_overnight_presidential_dogs}</b> <br />
                                    Training Retreat: <b>{overnightDogs.total_overnight_training_retreat_dogs}</b> <br />
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="h2" component="div" color="primary">
                                    {overnightDogs.total_overnight_dogs}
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
                                    Day Care Tomorrow
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {tomorrowDate ? `Total day care on ${tomorrowDate}.` : 'Loading...'}
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="body1" component="div">
                                    Full Day: <b>{tomorrowDayCareDogs.total_full_day_dogs}</b> <br />
                                    Half Day: <b>{tomorrowDayCareDogs.total_half_day_dogs}</b> <br />
                                    Day Train: <b>{tomorrowDayCareDogs.total_day_train_dogs}</b> <br />
                                    Unknown Type: <b>{tomorrowDayCareDogs.total_unknown_daycare_dogs}</b> <br />
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography variant="h2" component="div" color="primary">
                                    {tomorrowDayCareDogs.total_dogs}
                                </Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
                <Grid size={6}>
                    <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '250px', cursor: 'pointer' }} onClick={() => setDayCareModalOpen(true)}>
                        <Grid container spacing={1}>
                            <Typography variant="h5" component="div" color="primary">
                                Day Care Data
                            </Typography>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                {statusLoading ? <Typography>...</Typography> : (status && status.day_care_file_exists) ? <CheckCircleOutlineIcon color="success" /> : <CancelIcon color="error" />}
                            </div>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {statusLoading ? <Typography>...</Typography> : (status && status.day_care_file_exists) ? `As of: ${dayjs(status.day_care_file_last_modified).format('MMM D, YYYY hh:mm:ss A')}` : <></>}
                                </Typography>
                            </div>
                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={6}>
                                Total Dogs:
                            </Grid>
                            <Grid size={6}>
                                <Typography component="div" color="primary">
                                    <b>{dayCareData.total_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={6}>
                                Total Employee Dogs:
                            </Grid>
                            <Grid size={6}>
                                <Typography component="div" color="primary">
                                    <b>{dayCareData.total_employee_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={6}>
                                Total Day Care Dogs:
                            </Grid>
                            <Grid size={6}>
                                <Typography component="div" color="primary">
                                    <b>{dayCareData.total_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={6}>
                                Total Unknown Care Type Dogs:
                            </Grid>
                            <Grid size={6}>
                                <Typography component="div" color="primary">
                                    <b>{dayCareData.total_unknown_daycare_dogs}</b>
                                </Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
                <Grid size={6}>
                    <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '250px', cursor: 'pointer' }} onClick={() => setBoardingModalOpen(true)}>
                        <Grid container spacing={1}>
                            <Typography variant="h5" component="div" color="primary">
                                Boarding Data
                            </Typography>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                {statusLoading ? <Typography>...</Typography> : (status && status.boarding_file_exists) ? <CheckCircleOutlineIcon color="success" /> : <CancelIcon color="error" />}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {statusLoading ? <Typography>...</Typography> : (status && status.boarding_file_exists) ? `As of: ${dayjs(status.boarding_file_last_modified).format('MMM D, YYYY hh:mm:ss A')}` : <></>}
                                </Typography>
                            </div>

                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={12}>
                                <Typography component="div" color="primary">
                                    <b>Arriving ({boardingData.total_arriving_dogs})</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Classic Arrivals:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_arriving_classic_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Presidential Arrivals:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_arriving_presidential_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Training Retreat Arrivals:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_arriving_training_retreat_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography component="div" color="primary">
                                    <b>Departing ({boardingData.total_departing_dogs})</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Classic Departures:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_departing_classic_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Presidential Departures:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_departing_presidential_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Training Retreat Departures:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_departing_training_retreat_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography component="div" color="primary">
                                    <b>Overnight ({boardingData.total_overnight_dogs})</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Classic Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_overnight_classic_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Presidential Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_overnight_presidential_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Training Retreat Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_overnight_training_retreat_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={12}>
                                <Typography component="div" color="primary">
                                    <b>Totals</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total Classic Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_classic_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total Presidential Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_presidential_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total Training Retreat Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_training_retreat_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total Employee Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_employee_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total Dog Overnight Stays:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_dogs}</b>
                                </Typography>
                            </Grid>
                            <Grid size={5}>
                                Total In-House Dogs:
                            </Grid>
                            <Grid size={1}>
                                <Typography component="div" color="primary">
                                    <b>{boardingData.total_in_house_dogs}</b>
                                </Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
            <Dialog
                open={dayCareModalOpen}
                onClose={() => setDayCareModalOpen(false)}
                fullWidth
                maxWidth="xl"
                aria-labelledby="daycare-table-dialog-title"
            >
                <DialogTitle id="daycare-table-dialog-title">Day Care Appointments {startDate}</DialogTitle>
                <DialogContent dividers>
                    {dayCareAppointments.length > 0 ? (
                        <DayCareTable data={dayCareAppointments} />
                    ) : (
                        <Typography>No day care appointments available for the selected date range.</Typography>
                    )}
                </DialogContent>
            </Dialog>
            <Dialog
                open={boardingModalOpen}
                onClose={() => setBoardingModalOpen(false)}
                fullWidth
                maxWidth="xl"
                aria-labelledby="boarding-table-dialog-title"
            >
                <DialogTitle id="boarding-table-dialog-title">Boarding Appointments {startDate}</DialogTitle>
                <DialogContent dividers>
                    {boardingAppointments.length > 0 ? (
                        <BoardingTable data={boardingAppointments} />
                    ) : (
                        <Typography>No boarding appointments available for the selected date range.</Typography>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

export default Dashboard;