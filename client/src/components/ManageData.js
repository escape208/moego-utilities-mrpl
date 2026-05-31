import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import { Paper, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Tooltip } from "@mui/material";
import { Button } from "@mui/material";
import axios from "axios";
import { DataGrid } from '@mui/x-data-grid';
import { useState, useEffect, useMemo, useRef } from 'react';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import MUICircularProgress from '@mui/material/CircularProgress';
import Checkbox from '@mui/material/Checkbox';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';


function ManageData() {

    document.title = "MoeGo Utilities - Manage Data";

    const fileInputRef = useRef(null);
    const [fileType, setFileType] = useState('daycare');
    const [status, setStatus] = useState(null);
    const [statusLoading, setStatusLoading] = useState(true);
    const [replaceExisting, setReplaceExisting] = useState(false);
    const [alert, setAlert] = useState({ visible: false, status: '', message: '' });
    const [selectedFile, setSelectedFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileInputChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (file) {
            setSelectedFile(file);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer.files?.[0] || null;
        if (file) {
            setSelectedFile(file);
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        setIsDragging(false);
    };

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

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleUpload = async (e) => {
        console.debug("Upload button clicked");
        e.preventDefault();

        if (!selectedFile) {
            setAlert({ visible: true, status: 'error', message: 'No file selected.' });
            return;
        }

        const formData = new FormData();
        formData.append("filetype", fileType);
        formData.append("file", selectedFile);
        formData.append("replace_existing", replaceExisting.toString());
        console.debug("File:");
        console.debug(selectedFile);
        console.debug("File Type:");
        console.debug(formData.get("filetype"));

        axios.post(`${process.env.REACT_APP_SERVER_PROTOCOL}://${process.env.REACT_APP_SERVER_URI}:${process.env.REACT_APP_SERVER_PORT}/manage_data/`, formData)
            .then((response) => {
                console.debug("Response");
                console.debug(response.data);
                setDayCareResults(response.data);
                // refresh server status after upload
                fetchStatus();
                setAlert({ visible: true, status: 'success', message: `${fileType} uploaded successfully!` });
            })
            .catch(e => {
                console.error("Error during axios call:");
                console.error(e);
                setAlert({ visible: true, status: 'error', message: 'Error uploading file.' });
            })
    }

    const [dayCareResults, setDayCareResults] = useState();

    const [loading, setLoading] = useState(false);

    return (
        <>
            {handleAlerts()}
            <Grid container spacing={3}>
                <Grid size={6}>
                    <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '250px' }}>
                        <Grid container spacing={1}>
                            <Typography variant="h5" component="div" color="primary">
                                Add Data
                                <Tooltip title={"Go to MoeGo Reports and select either the 'Daycare' or 'Boarding' appointment list report. The data will be parsed and added to the system."} placement="right">
                                    <InfoOutlinedIcon fontSize="small" color="info" />
                                </Tooltip>
                            </Typography>
                        </Grid>
                        <Grid container spacing={1}>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx"
                                style={{ display: 'none' }}
                                onChange={handleFileInputChange}
                            />
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                style={{
                                    border: `2px dashed ${isDragging ? '#1976d2' : '#999'}`,
                                    borderRadius: 8,
                                    padding: '24px',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    backgroundColor: isDragging ? '#e3f2fd' : '#fafafa',
                                    width: '100%'
                                }}
                            >
                                <Typography variant="body1" component="div" color="textSecondary">
                                    Drag and drop an .xlsx file here, or click to browse.
                                </Typography>
                                {selectedFile && (
                                    <Typography variant="body2" component="div" color="textPrimary" sx={{ marginTop: 1 }}>
                                        Selected File: {selectedFile.name}
                                    </Typography>
                                )}
                            </div>
                        </Grid>
                        <Grid container spacing={1}>
                            <Grid size={12}>
                                <FormControl component="fieldset" style={{ marginTop: '8px' }}>
                                    <Typography variant="body1" component="div" color="primary">
                                        <b>File Type</b>
                                    </Typography>
                                    <RadioGroup
                                        row
                                        value={fileType}
                                        onChange={e => setFileType(e.target.value)}
                                        name="file-type-group"
                                    >
                                        <FormControlLabel value="daycare" control={<Radio />} label="Daycare" />
                                        <FormControlLabel value="boarding" control={<Radio />} label="Boarding" />
                                    </RadioGroup>
                                </FormControl>
                            </Grid>
                            <Grid container spacing={1}>
                                <Grid size={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox checked={replaceExisting} onChange={(e) => setReplaceExisting(e.target.checked)} name="replace-existing" />
                                        }
                                        label="Replace Existing Data"
                                    />
                                    <Tooltip title={"Check if you want to remove all existing data with the new file.  Use this to reset the data if you suspect corruption."} placement="right">
                                        <InfoOutlinedIcon fontSize="small" color="info" />
                                    </Tooltip>
                                </Grid>
                            </Grid>
                            <Grid container spacing={1}>
                                {selectedFile && (
                                    <Button variant="contained" color="primary" onClick={handleUpload}>Upload</Button>
                                )}
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
                <Grid size={6}>
                    <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', minHeight: '250px' }}>
                        <Grid container spacing={1}>
                            <Typography variant="h5" component="div" color="primary">
                                Day Care Data
                            </Typography>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                {statusLoading ? <Typography>...</Typography> : (status && status.day_care_file_exists) ? <CheckCircleOutlineIcon color="success" /> : <CancelIcon color="error" />}
                            </div>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {statusLoading ? <Typography>...</Typography> : (status && status.day_care_file_exists) ? `Updated: ${dayjs(status.day_care_file_last_modified).format('MMM D, YYYY hh:mm:ss A')}` : <></>}
                                </Typography>
                            </div>
                        </Grid>
                        <Grid container spacing={1}>
                            <Typography variant="h5" component="div" color="primary">
                                Boarding Data
                            </Typography>
                            <div style={{ marginLeft: 12, display: 'flex', alignItems: 'center' }}>
                                {statusLoading ? <Typography>...</Typography> : (status && status.boarding_file_exists) ? <CheckCircleOutlineIcon color="success" /> : <CancelIcon color="error" />}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <Typography variant="body2" component="div" color="textSecondary">
                                    {statusLoading ? <Typography>...</Typography> : (status && status.boarding_file_exists) ? `Updated: ${dayjs(status.boarding_file_last_modified).format('MMM D, YYYY hh:mm:ss A')}` : <></>}
                                </Typography>
                            </div>
                        </Grid>
                    </Paper>
                </Grid>

            </Grid>
        </>
    );
}

export default ManageData;