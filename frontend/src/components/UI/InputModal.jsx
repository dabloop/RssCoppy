import {
    Dialog,
    Button,
    TextField,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";


export default function InputModal({ view, title, onConfirm, onCancel, children }) {
    return (
        <Dialog open={view} onClose={onCancel}>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                {children}
            </DialogContent>
            <DialogActions>
                <Button variant="contained" onClick={onConfirm}>Confirm</Button>
                <Button variant="contained" onClick={onCancel} sx={{ backgroundColor: "rgb(255, 0, 0)", "&:hover": { backgroundColor: "rgb(148, 0, 0)" }, color: "white" }}>Cancel</Button>
            </DialogActions>
        </Dialog>
    );
}