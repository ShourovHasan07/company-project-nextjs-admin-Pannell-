"use client";

// React Imports
import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";

// MUI Imports
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import Button from "@mui/material/Button";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import MenuItem from "@mui/material/MenuItem";

// Third-party Imports
import { toast } from "react-toastify";
import { Controller, useForm } from "react-hook-form";

// Components Imports
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import { useSession } from "next-auth/react";

import CustomTextField from "@core/components/mui/TextField";

import pageApiHelper from "@/utils/pageApiHelper";
import CustomAutocomplete from "@/@core/components/mui/Autocomplete";
import { Chip } from "@mui/material";

// Zod Imports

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

const EditForm = ({ MoodData,roles  }) => {

   const tableData = MoodData.data

 

   console.log("MoodData Data in Edit MoodData:", tableData);
  



  

  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: session } = useSession();
  const token = session?.accessToken;

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
  name: tableData?.name || "",
  description: tableData?.description || "",
  status: tableData?.status ?? true,
  genre_id: tableData?.genres || [],
}
  });

  // form submission
const onSubmit = async (formData) => {
  setIsSubmitting(true);

  try {
    const genres = formData.genre_id || [];

    if (genres.length === 0) {
      toast.error("At least one genre is required");
      setIsSubmitting(false);
      return;
    }

    // JSON payload
    const payload = {
      name: formData.name.trim(),
      description: formData.description,
      status: formData.status,
      genre_id: genres.map(g => ({ _id: g._id })), // ✅ JSON array of objects
    };

    const res = await pageApiHelper.put(
      `moods/${tableData._id}`,
      payload, // <-- JSON here
      token
    );

    if (res?.success && res?.data?.success) {
      toast.success("Moods updated successfully");
      router.push("/moods");
    } else {
      toast.error(res?.data?.message || "Update failed");
    }

  } catch (err) {
    toast.error(err.message || "Something went wrong");
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <Card>
      <CardHeader title="Mood Info" />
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
                  render={({ field }) => (
                    <CustomAutocomplete
                      {...field}
                      multiple
                     options={tableData?.genres || []}
                      id="genres._id"
                      className="mb-4"
                      getOptionLabel={(option) => option.name || ""}
                      renderInput={(params) => (
                        <CustomTextField
                          {...params}
                          label="genres"
                          placeholder="Select Genres"
                          error={!!errors.genre_id}
                          helperText={errors.genre_id?.message}
                        />
                      )}
                      renderTags={(catValue, getCatProps) =>
                        catValue.map((option, index) => (
                          <Chip
                            label={option.name}
                            {...getCatProps({ index })}
                           key={option._id}
                            size="small"
                          />
                        ))
                      }
                      onChange={(_, value) => field.onChange(value)}
                      value={field.value || []}
                      isOptionEqualToValue={(option, value) =>
                       option._id === value._id
                      }
                    />
                  )}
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
                  href={"/moods"}
                >
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
    </Card>
  );
};

export default EditForm;
