// React Imports
import { useState } from "react";

// MUI Imports
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import useMediaQuery from "@mui/material/useMediaQuery";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

const DisbursementFailedDialog = (props) => {
  const { dialogData, handleCloseDialog } = props;

  // Hooks
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      fullScreen={fullScreen}
      open={dialogData.open}
      onClose={handleCloseDialog}
      aria-labelledby="confirm-dialog"
      closeAfterTransition={false}
      maxWidth='md'
    >
      <DialogContent className="flex flex-col p-6">
        <Typography variant="h4" className="mb-3">
          Failed Reason of Ac No:  <span className="text-primary">{dialogData.account_no}</span>
        </Typography>

        <Typography>
          {dialogData.text}
        </Typography>
      </DialogContent>

      <DialogActions className="dialog-actions-dense justify-end">
        <Button variant="outlined" onClick={handleCloseDialog}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DisbursementFailedDialog;
