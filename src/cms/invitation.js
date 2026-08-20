import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import TablePagination from '@mui/material/TablePagination';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { uploadToCloudinary, getMediaUrl } from '../common/cloudinary';


const Invitations = () => {
    const [data, setData] = useState([]);
    const [form, setForm] = useState({
        title_en: '',
        title_ta: '',
        description_en: '',
        description_ta: '',
        date_en: '',
        date_ta: '',
        location_en: '',
        location_ta: '',
        sub_description_en: '',
        sub_description_ta: '',
        isDisabled: false,
        image: null,
        imageUrl: '',
        video: null,
        videoUrl: '',
        file: null,
        fileUrl: ''
    });
    const [editId, setEditId] = useState(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/invitation/cms`);
            if (response.data.status === "success") {
                const updatedData = response.data.data.map((item, index) => ({
                    ...item,
                    Id: index + 1,
                    isDisabled: item.isDisabled || false
                }));
                setData(updatedData);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleEdit = (item) => {
        setForm({
            title_en: item.title_en,
            title_ta: item.title_ta,
            description_en: item.description_en,
            description_ta: item.description_ta,
            date_en: item.date_en,
            date_ta: item.date_ta,
            location_en: item.location_en,
            location_ta: item.location_ta,
            sub_description_en: item.sub_description_en,
            sub_description_ta: item.sub_description_ta,
            isDisabled: item.isDisabled,
            image: item.image || null,
            imageUrl: item.image && typeof item.image === 'string' && item.image.startsWith('http') ? item.image : '',
            video: item.video || null,
            videoUrl: item.video && typeof item.video === 'string' && item.video.startsWith('http') ? item.video : '',
            file: item.file || null,
            fileUrl: item.file && typeof item.file === 'string' && item.file.startsWith('http') ? item.file : '',
        });
        setEditId(item.id);
        setIsFormVisible(true);
    };

    const handleDelete = (id) => {
        setDeleteId(id);
        setOpenDialog(true);
    };

    const confirmDelete = async () => {
        try {
            const response = await axios.delete(`${process.env.REACT_APP_API_URL}/api/invitation/invitation/${deleteId}`);
            if (response.data.status === "success") {
                setData(prevData => prevData.filter(item => item.id !== deleteId));
                setMessage('Invitation deleted successfully');
                setMessageType('success');
            } else {
                setMessage('Failed to delete the invitation: ' + response.data.message);
                setMessageType('error');
            }
            setOpenSnackbar(true);
        } catch (error) {
            console.error("Error deleting the invitation:", error);
            setMessage('Error deleting the invitation');
            setMessageType('error');
            setOpenSnackbar(true);
        }
        setOpenDialog(false);
        setDeleteId(null);
    };

    const handleStatusToggle = async (id) => {
        const item = data.find(row => row.id === id);
        const updatedStatus = !item.isDisabled;
        try {
            const response = await axios.put(`${process.env.REACT_APP_API_URL}/api/invitation/invitation/${id}`, { isDisabled: updatedStatus });

            if (response.data.status === "success") {
                setData(prevRows =>
                    prevRows.map(row =>
                        row.id === id ? { ...row, isDisabled: updatedStatus } : row
                    )
                );
                setMessage('Status updated successfully');
                setMessageType('success');
            } else {
                setMessage('Failed to update status: ' + response.data.message);
                setMessageType('error');
            }
            setOpenSnackbar(true);
        } catch (error) {
            console.error("Error updating status:", error);
            setMessage('Error updating status');
            setMessageType('error');
            setOpenSnackbar(true);
        }
    };

    // const handleInputChange = (e) => {
    //     const { name, value, type, checked, files } = e.target;
    //     setForm(prevForm => ({
    //         ...prevForm,
    //         [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    //     }));
    // };
    const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'file') {
        console.log("File selected:", files[0]);
        setForm(prevForm => ({
            ...prevForm,
            [name]: files && files.length > 0 ? files[0] : null
        }));
    } else if (type === 'checkbox') {
        setForm(prevForm => ({
            ...prevForm,
            [name]: checked
        }));
    } else {
        setForm(prevForm => ({
            ...prevForm,
            [name]: value
        }));
    }
};


     const handleFormSubmit = async (e) => {
    e.preventDefault();

    try {
        let imageUrl = form.image;
        let videoUrl = form.video;
        let fileUrl = form.file;

        // Upload new image to Cloudinary
        if (form.image instanceof File) {
            imageUrl = await uploadToCloudinary(form.image, 'image', 'world-tamil-siragam/invitations');
        } else if (form.imageUrl && form.imageUrl.trim()) {
            imageUrl = form.imageUrl.trim();
        }

        // Upload new video to Cloudinary
        if (form.video instanceof File) {
            videoUrl = await uploadToCloudinary(form.video, 'video', 'world-tamil-siragam/invitations');
        } else if (form.videoUrl && form.videoUrl.trim()) {
            videoUrl = form.videoUrl.trim();
        }

        // Upload new PDF/document to Cloudinary
        if (form.file instanceof File) {
            fileUrl = await uploadToCloudinary(form.file, 'raw', 'world-tamil-siragam/invitations');
        } else if (form.fileUrl && form.fileUrl.trim()) {
            fileUrl = form.fileUrl.trim();
        }

        const requestData = {
            title_en: form.title_en,
            title_ta: form.title_ta,
            description_en: form.description_en,
            description_ta: form.description_ta,

            date_en: form.date_en
                ? new Date(form.date_en).toISOString().split('T')[0]
                : '',

            date_ta: form.date_ta
                ? new Date(form.date_ta).toISOString().split('T')[0]
                : '',

            location_en: form.location_en,
            location_ta: form.location_ta,
            sub_description_en: form.sub_description_en,
            sub_description_ta: form.sub_description_ta,

            isDisabled: form.isDisabled,

            // Cloudinary URLs
            image: typeof imageUrl === 'string' ? imageUrl : null,
            video: typeof videoUrl === 'string' ? videoUrl : null,
            file: typeof fileUrl === 'string' ? fileUrl : null
        };

        if (editId) {

            const response = await axios.put(
                `${process.env.REACT_APP_API_URL}/api/invitation/invitation/${editId}`,
                requestData
            );

            if (response.data.status === "success") {
                await fetchData();

                setEditId(null);
                setMessage('Invitation updated successfully');
                setMessageType('success');
            } else {
                setMessage(
                    'Failed to update invitation: ' +
                    response.data.message
                );
                setMessageType('error');
            }

        } else {

            const response = await axios.post(
                `${process.env.REACT_APP_API_URL}/api/invitation/invitation`,
                requestData
            );

            if (response.data.status === "success") {
                await fetchData();

                setMessage('Invitation added successfully');
                setMessageType('success');
            } else {
                setMessage(
                    'Failed to add invitation: ' +
                    response.data.message
                );
                setMessageType('error');
            }
        }

        setForm({
            title_en: '',
            title_ta: '',
            description_en: '',
            description_ta: '',
            date_en: '',
            date_ta: '',
            location_en: '',
            location_ta: '',
            sub_description_en: '',
            sub_description_ta: '',
            isDisabled: false,
            image: null,
            imageUrl: '',
            video: null,
            videoUrl: '',
            file: null,
            fileUrl: ''
        });

        setIsFormVisible(false);
        setOpenSnackbar(true);

    } catch (error) {
        console.error("Error submitting form:", error);

        setMessage(
            error.response?.data?.message ||
            'Error submitting invitation'
        );

        setMessageType('error');
        setOpenSnackbar(true);
    }
};

    const handleAddClick = () => {
        setForm({
            title_en: '',
            title_ta: '',
            description_en: '',
            description_ta: '',
            date_en: '',
            date_ta: '',
            location_en: '',
            location_ta: '',
            sub_description_en: '',
            sub_description_ta: '',
            isDisabled: false,
            image: null,
            imageUrl: '',
            video: null,
            videoUrl: '',
            file: null,
            fileUrl: ''
        });
        setEditId(null);
        setIsFormVisible(true);
    };

    const handleCancel = () => {
        setIsFormVisible(false);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSnackbarClose = () => {
        setOpenSnackbar(false);
    };

    const handleDialogClose = () => {
        setOpenDialog(false);
        setDeleteId(null);
    };

    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h4" component="h2" gutterBottom
                sx={{
                    pt: { xs: 6, sm: 0 },
                    textAlign: { xs: 'center', sm: 'left' }
                }}>
                Invitation
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-end' }, mb: 2 }}>
                <Button variant="contained" color="primary" onClick={handleAddClick}>
                    Add Invitation
                </Button>
            </Box>
            {isFormVisible ? (
                <Box>
                    <Typography variant="h6" component="h2">
                        {editId ? 'Edit Invitation' : 'Add Invitation'}
                    </Typography>
                    <form onSubmit={handleFormSubmit}>
                        <TextField
                            name="title_en"
                            label="Title (EN)"
                            value={form.title_en}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="title_ta"
                            label="Title (TA)"
                            value={form.title_ta}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="description_en"
                            label="Description (EN)"
                            value={form.description_en}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="description_ta"
                            label="Description (TA)"
                            value={form.description_ta}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        {/* <TextField
                            name="date_en"
                            label="Date (EN)"
                            value={form.date_en}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="date_ta"
                            label="Date (TA)"
                            value={form.date_ta}
                            onChange={handleInputChange}
                            fullWidth margin="normal"
                        /> */}
                        <TextField
                            // label="Date (EN)"
                            name="date_en"
                            value={form.date_en ? form.date_en.split('T')[0] : ''}  // Format as yyyy-mm-dd
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            type="date"
                            inputProps={{ pattern: "\\d{4}-\\d{2}-\\d{2}" }}  // Ensure proper format
                        />

                        <TextField
                            // label="Date (TA)"
                            name="date_ta"
                            value={form.date_ta ? form.date_ta.split('T')[0] : ''}  // Format as yyyy-mm-dd
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            type="date"
                            inputProps={{ pattern: "\\d{4}-\\d{2}-\\d{2}" }}  // Ensure proper format
                        />

                        <TextField
                            name="location_en"
                            label="Location (EN)"
                            value={form.location_en}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="location_ta"
                            label="Location (TA)"
                            value={form.location_ta}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="sub_description_en"
                            label="Sub Description (EN)"
                            value={form.sub_description_en}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            name="sub_description_ta"
                            label="Sub Description (TA)"
                            value={form.sub_description_ta}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                        />
                        <Box display="flex" alignItems="center" mt={2}>
                            <Typography>Status</Typography>
                            <Switch
                                name="isDisabled"
                                checked={form.isDisabled}
                                onChange={handleInputChange}
                                color="success"
                            />
                        </Box>
                       {form.image && (
    <Box mt={2}>
        {form.image instanceof File ? (
            <img
                src={URL.createObjectURL(form.image)}
                alt="Invitation"
                style={{
                    width: '150px',
                    height: 'auto'
                }}
            />
        ) : (
            <img
                src={getMediaUrl(form.image)}
                alt="Invitation"
                style={{
                    width: '150px',
                    height: 'auto'
                }}
            />
        )}
    </Box>
)}
                        <TextField
                            label="Image URL (paste link)"
                            name="imageUrl"
                            value={form.imageUrl}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            placeholder="https://..."
                        />
                        <br />
                       {form.video && (
    <Box mt={2}>
        {form.video instanceof File ? (
            <video
                src={URL.createObjectURL(form.video)}
                controls
                style={{ width: '260px', height: 'auto' }}
            />
        ) : (
            <video
                src={getMediaUrl(form.video)}
                controls
                style={{ width: '260px', height: 'auto' }}
            />
        )}
    </Box>
)}
                        {/* <TextField
                            label="Video URL (paste link)"
                            name="videoUrl"
                            value={form.videoUrl}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            placeholder="https://..."
                        /> */}
                        <br />
                       {form.file && (
    <Box mt={2}>
        <span className="text-black font-semibold">
            Read our Assembly Ceremony Flower and Handbook :
        </span>

        <Button
            onClick={() =>
                window.open(
                    form.file instanceof File
                        ? URL.createObjectURL(form.file)
                        : getMediaUrl(form.file),
                    '_blank',
                    'noopener,noreferrer'
                )
            }
            variant="contained"
            color="primary"
            sx={{ marginLeft: "0.5%" }}
        >
            Click here
        </Button>
    </Box>
)}
                        <TextField
                            label="PDF/Document URL (paste link)"
                            name="fileUrl"
                            value={form.fileUrl}
                            onChange={handleInputChange}
                            fullWidth
                            margin="normal"
                            placeholder="https://..."
                        />

                        <Box sx={{ mt: 2 }}>
                            <Button type="submit" variant="contained" color="primary">
                                {editId ? 'Update' : 'Add'}
                            </Button>
                            <Button onClick={handleCancel} variant="contained" color="secondary" sx={{ ml: 2 }}>
                                Cancel
                            </Button>
                        </Box>
                    </form>
                </Box>
            ) : (
                <>
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} aria-label="invitation table">
                            <TableHead>
                                <TableRow>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>S.No</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Title (EN)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Title (TA)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Description (EN)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Description (TA)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Date (EN)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Date (TA)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Location (EN)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Location (TA)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Sub Description (EN)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Sub Description (TA)</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Status</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Edit</TableCell>
                                    <TableCell style={{ fontSize: '16px', fontWeight: 'bold' }}>Delete</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell>{row.Id}</TableCell>
                                        <TableCell>{row.title_en}</TableCell>
                                        <TableCell>{row.title_ta}</TableCell>
                                        <TableCell>{row.description_en}</TableCell>
                                        <TableCell>{row.description_ta}</TableCell>
                                        <TableCell>{new Date(row.date_en).toISOString().split('T')[0]}</TableCell>
                                        <TableCell>{new Date(row.date_ta).toISOString().split('T')[0]}</TableCell>
                                        <TableCell>{row.location_en}</TableCell>
                                        <TableCell>{row.location_ta}</TableCell>
                                        <TableCell>{row.sub_description_en}</TableCell>
                                        <TableCell>{row.sub_description_ta}</TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={row.isDisabled}
                                                onChange={() => handleStatusToggle(row.id)}
                                                color={row.isDisabled ? 'success' : 'error'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                color="primary"
                                                onClick={() => handleEdit(row)}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                color="secondary"
                                                onClick={() => handleDelete(row.id)}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={data.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </>
            )}
            <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleSnackbarClose}>
                <Alert onClose={handleSnackbarClose} severity={messageType} sx={{ width: '100%' }}>
                    {message}
                </Alert>
            </Snackbar>
            <Dialog
                open={openDialog}
                onClose={handleDialogClose}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you sure you want to delete this invitation?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDialogClose} type="submit" variant="contained" color="primary">
                        Cancel
                    </Button>
                    <Button onClick={confirmDelete} variant="contained" color="secondary">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Invitations;