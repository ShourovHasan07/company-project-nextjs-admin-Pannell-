"use client";

// React Imports
import { useRef, useState, useEffect } from "react";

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

// Validation Schema
const schema = z
  .object({

    name: z.string().min(3, "Name must be at least 3 characters"),


    type_id: z.string(),
   
    status: z.boolean().default(true),

    image: z
    .any()
    .optional()
    .refine(
      (file) =>
        !file || (file instanceof FileList && file.length > 0),
      { message: "Image is required" }
    ),


  })


   // Handle file input change
  const handleImageChange = (files, onChange) => {
    if (!files?.[0]) return;
    onChange(files);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(files[0]);
  };







const CreateForm = ({ tableData }) => {

    const fileInputRef = useRef(null); 




  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

    //const [imagePreview, setImagePreview] = useState(comp?.image || null);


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

      type_id: "",
   
      status: '',
       image: null,
    },
  });

  //form submission
  const { data: session } = useSession();
  const token = session?.accessToken;

  const onSubmit = async (formData) => {

    

    setIsSubmitting(true);

    try {
      const form = new FormData();

      // form.append("role", formData.role.toString());
      form.append("name", formData.name.trim());

      form.append("type_id", formData.type_id);

     
      form.append("status", formData.status.toString());

       // Append image if selected
      if (formData.image?.[0]) {
        form.append("image", formData.image[0]);
      }


      const headerConfig = {
        headers: { "Content-Type": "multipart/form-data" },
      };

      const res = await pageApiHelper.post(`watchPlatforms`, form, token, headerConfig);



      if (!res?.success && res?.status === 400) {
        const errors = res?.data?.data?.errors || {};

        Object.keys(errors).forEach((key) => {
          setError(key, { type: "server", message: errors[key] });
        });

        return;
      }

      if (res?.success && res?.data?.success) {
        toast.success("watchPlatforms created successfully");
        reset();
        router.push("/watchPlatforms");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRouteURL actions={["create"]} subject="watchPlatforms">
      <Card>
        <CardHeader title="New Watch Platform Info" />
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



                <Grid size={{ md: 6 }}>
                  <Controller
                    name="type_id"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        fullWidth
                        className="mb-4"
                        label="TypeID"
                        placeholder="Select TypeID"
                        {...(errors.type_id && {
                          error: true,
                          helperText: errors.type_id.message,
                        })}
                      >
                        {tableData?.map((createOption) => (
                          <MenuItem key={createOption._id} value={createOption._id}>
                            {createOption.numericId}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    )}
                  />





                  <Controller
                name="image"
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <div>
                    <CustomTextField
                      {...field}
                      type="file"
                      fullWidth
                      className="mb-4"
                      label="Upload Image"
                      inputRef={fileInputRef}
                      inputProps={{
                        accept: "image/*",
                        onChange: (e) =>
                          handleImageChange(e.target.files, onChange),
                      }}
                      error={!!errors.image}
                      helperText={errors.image?.message}
                    />

                    {/* {imagePreview && (
                      <div className="mb-4 h-[100px] flex items-center">
                        <img
                          src={imagePreview || ""}

                          className="max-h-[100px] rounded-md object-contain"
                        />
                      </div>
                    )} */}

                  </div>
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
