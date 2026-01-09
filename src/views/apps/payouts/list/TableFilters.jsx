// React Imports
import { useState, useEffect, useCallback } from "react";

import { useSession } from "next-auth/react";

// MUI Imports
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid2";
import MenuItem from "@mui/material/MenuItem";

// Component Imports
import CustomTextField from "@core/components/mui/TextField";

const TableFilters = ({ filters, onFiltersChange }) => {
  const acStatus = [
    { value: 'all', title: 'All' },
    { value: 'pending', title: 'Pending' },
    { value: 'inprogress', title: 'Inprogress' },
    { value: 'transferred', title: 'Transferred' },
  ]

  // Handle individual filter changes
  const handleSearchChange = useCallback(
    (e) => {
      onFiltersChange({ search: e.target.value });
    },
    [onFiltersChange]
  );

  const handleStatusChange = useCallback(
    (e) => {
      onFiltersChange({ status: e.target.value });
    },
    [onFiltersChange]
  );

  return (
    <CardContent>
      <Grid container spacing={6}>
        {/* Search */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <CustomTextField
            fullWidth
            label="Search"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search by batch no."
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <CustomTextField
            label="Status"
            select
            fullWidth
            id="select-status"
            value={filters.status}
            onChange={handleStatusChange}
            slotProps={{
              select: { displayEmpty: true },
            }}
          >
            {acStatus?.map((st) => (
              <MenuItem key={st.value} value={st.value}>
                {st.title}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
      </Grid>
    </CardContent>
  );
};

export default TableFilters;
