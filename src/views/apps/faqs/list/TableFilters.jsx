// React Imports
import { useEffect, useState, useCallback } from "react";

import { useSession } from "next-auth/react";

// MUI Imports
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid2";
import MenuItem from "@mui/material/MenuItem";

// Component Imports
import CustomTextField from "@core/components/mui/TextField";

import pageApiHelper from "@/utils/pageApiHelper";

const TableFilters = ({ filters, onFiltersChange }) => {
  const { data: session } = useSession();
  const token = session?.accessToken;
  const [categories, setCategories] = useState([]);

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

  const handleCategoryChange = useCallback(
    (e) => {
      onFiltersChange({ category: e.target.value });
    },
    [onFiltersChange]
  );


  useEffect(() => {
    const getCategories = async () => {
      if (token) {
        try {
          const result = await pageApiHelper.get(
            "faq-categories",
            {},
            token,
          );

          if (result.success && result?.data?.data?.categories) {
            setCategories(result.data.data.categories);
          }
        } catch (error) { }
      }
    };

    getCategories();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <CardContent>
      <Grid container spacing={6}>
        {/* Search */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <CustomTextField
            fullWidth
            label="Search"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search by question or answer"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 3 }}>
          <CustomTextField
            label="Category"
            select
            fullWidth
            id="select-category-filter"
            value={filters.category}
            onChange={handleCategoryChange}
            slotProps={{
              select: { displayEmpty: true },
            }}
          >
            <MenuItem value="all">All</MenuItem>
            {categories?.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* Status */}
        <Grid size={{ xs: 12, sm: 3 }}>
          <CustomTextField
            label="Status"
            select
            fullWidth
            value={filters.status}
            onChange={handleStatusChange}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="true">Active</MenuItem>
            <MenuItem value="false">Inactive</MenuItem>
          </CustomTextField>
        </Grid>
      </Grid>
    </CardContent>
  );
};

export default TableFilters;
