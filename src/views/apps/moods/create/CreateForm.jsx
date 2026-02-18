"use client";

// React Imports
import { useState } from "react";

import Link from "next/link";

// MUI Imports
import { useRouter } from "next/navigation";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import Button from "@mui/material/Button";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

// Third-party Imports
import { toast } from "react-toastify";
import { Controller, useForm } from "react-hook-form";

// Components Imports

import { useSession } from "next-auth/react";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import CustomTextField from "@core/components/mui/TextField";

import pageApiHelper from "@/utils/pageApiHelper";
import ProtectedRouteURL from "@/components/casl/ProtectedRoute";
import CustomAutocomplete from "@/@core/components/mui/Autocomplete";
import { Chip } from "@mui/material";

// Validation Schema
const schema = z
  .object({

    name: z.string().min(3, "Name must be at least 3 characters"),


   genre_id: z.array(
    z.object({
      _id: z.string(),
      name: z.string(),
    })
  ).min(1, "Genre is required"),

    description: z.string(),
    status: z.boolean().default(true),
  })


const CreateForm = ({ tableData }) => {

  //console.log ("table data ",tableData)




  // States
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Hooks
  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {

      name: "",

      genre_id: [],
      description: "",

      status: '',
    },
  });

  //form submission
  const { data: session } = useSession();
  const token = session?.accessToken;

const onSubmit = async (formData) => {
  setIsSubmitting(true);

  try {
   

    const genres = formData.genre_id || [];

    if (genres.length === 0) {
      toast.error("At least one genre is required");
      setIsSubmitting(false);
      return;
    }

    const form = new FormData();
    form.append("name", formData.name.trim());
    form.append("description", formData.description);
    form.append("status", formData.status.toString());

    // backend expects array of objects
    genres.forEach((g, index) => {
  form.append(`genre_id[${index}][_id]`, g._id);
});

    const headerConfig = {
      headers: { "Content-Type": "multipart/form-data" },
    };

    const res = await pageApiHelper.post("moods", form, token, );

    //console.log("DEBUG: mood post response:", res);

    if (!res?.success && res?.status === 400) {
      const errors = res?.data?.data?.errors || {};
      Object.keys(errors).forEach((key) =>
        setError(key, { type: "server", message: errors[key] })
      );
      return;
    }

    if (res?.success && res?.data?.success) {
      toast.success("Moods created successfully");
      reset();
      router.push("/moods");
    }
  } catch (error) {
    toast.error(error.message || "Something went wrong");
  } finally {
    setIsSubmitting(false);
  }
};
  return (
    <ProtectedRouteURL actions={["create"]} subject="Mood">
      <Card>
        <CardHeader title="New Mood Info" />
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={{ md: 6 }}>
              <Grid size={{ md: 6 }}>

                <Controller
                  name="name"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      className="mb-4"
                      label="Name"
                      placeholder="Name"
                      {...(errors.name && {
                        error: true,
                        helperText: errors.name.message,
                      })}
                    />
                  )}
                />



                <Grid size={{ md: 12 }}>


<Controller
  name="genre_id"
  control={control}
  rules={{ required: "At least one genre is required" }}
  render={({ field }) => {
    // 🔹 Step 1: Extract unique genre options from tableData
    const genreOptions =
      tableData?.flatMap((mood) => mood.genres || [])
        .filter(
          (genre, index, self) =>
            index === self.findIndex((g) => g._id === genre._id)
        ) || [];

    // console.log("DEBUG: genreOptions:", genreOptions); //  debug available options

    // //  Step  Debug current field value from react-hook-form
    // console.log("DEBUG: field.value before Autocomplete:", field.value);

    return (
      <CustomAutocomplete
        {...field}
        multiple
        options={genreOptions}
        id="genre_id"
        getOptionLabel={(option) => option.name || ""}
        renderInput={(params) => (
          <CustomTextField
            {...params}
            label="Genres"
            placeholder="Select Genres"
            error={!!errors.genre_id}
            helperText={errors.genre_id?.message}
          />
        )}
        renderTags={(selected, getTagProps) =>
          selected.map((option, index) => (
            <Chip
              label={option.name}
              {...getTagProps({ index })}
              key={option._id}
              size="small"
            />
          ))
        }
        //  onChange debug
        onChange={(event, value) => {
         // console.log("DEBUG: selected genres from Autocomplete:", value);
          field.onChange(value || []); // ensure always array
          //console.log("DEBUG: field.value after onChange:", field.value);
        }}
        value={field.value || []} // ensure not undefined
        isOptionEqualToValue={(option, value) => option._id === value._id}
      />
    );
  }}
/>




                  <Controller
                  name="description"
                  control={control}
                  rules={{ required: false }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      value={field.value || ""}
                      fullWidth
                      multiline
                      minRows={3}
                      className="mb-2"
                      label="Description"
                      placeholder=""
                      {...(errors.aboutMe && {
                        error: true,
                        helperText: errors.aboutMe.message,
                      })}
                    />
                  )}
                />
                </Grid>


                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => {
                    return (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(field.value)}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                        }
                        label="Active"
                      />
                    );
                  }}
                />
              </Grid>





              <Grid size={{ xs: 12 }} className="flex gap-4">
                <Button
                  variant="contained"
                  type="submit"
                  disabled={isSubmitting}
                  endIcon={
                    isSubmitting ? (
                      <i className="tabler-rotate-clockwise-2 motion-safe:animate-spin" />
                    ) : null
                  }
                >
                  Submit
                </Button>
                <Button
                  variant="tonal"
                  color="secondary"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => reset()}
                >
                  Reset
                </Button>

                <Button
                  variant="tonal"
                  color="error"
                  component={Link}
                  href={"/genres"}
                >
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </ProtectedRouteURL>
  );
};

export default CreateForm;
