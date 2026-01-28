"use client";

// React Imports
import {useRef, useState, useEffect} from "react";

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

// Third-party Imports
import { toast } from "react-toastify";
import { Controller, useForm } from "react-hook-form";

// Components Imports
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import { useSession } from "next-auth/react";

import CustomTextField from "@core/components/mui/TextField";

import pageApiHelper from "@/utils/pageApiHelper";

// Zod Imports
const schema = z.object({
  title: z
    .string({ message: "This field is required" })
    .min(1, "This field is required")
    .min(3, "Title must be at least 3 characters long"),
  subtitle: z.string().nullable().default(""),
  description: z.string().nullable().default(""),
  status: z.boolean().default(true),
});

const EditForm = ({ data }) => {

   const fileInputRef = useRef(null);


  const { item } = data;

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(item?.image || null);


  // Hooks
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ...item,
      title: item.title || "",
      subtitle: item.subtitle || "",
      description: item.description || "",
    },
  });


  useEffect(() => {
      setImagePreview(item?.image || null);
      reset({
        title: item?.title || "",
        subtitle: item?.subtitle || "",
        preTitle: item?.preTitle || "",
        description: item?.description || "",
        image: null,
      });
    }, [item, reset]);

    // Handle file input change
    const handleImageChange = (files, onChange) => {
      if (!files?.[0]) return;
      onChange(files);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(files[0]);
    };











  // form submission

  const { data: session } = useSession();
  const token = session?.accessToken;

  const onSubmit = async (formData) => {

    


    setIsSubmitting(true);

    try {
      const form = new FormData();

      form.append("title", formData.title.trim());
      form.append("subtitle", formData.subtitle.trim());
      form.append("description", formData.description.trim());
      form.append("status", formData.status.toString());


      // Append image if selected
      if (formData.image?.[0]) {
       form.append("image", formData.image[0]);
      }


       const headerConfig = {
        headers: {
          Authorization: `Bearer ${token}`,
          // Content-Type will be automatically set to multipart/form-data by Axios
        },
      };




      const res = await pageApiHelper.put(
        `components/${item.componentId}/component-items/${item.id}`,
        form,
        token,
        headerConfig
      );

      if (!res?.success && res?.status === 400) {
        let errors = res?.data?.data?.errors || [];

        if (errors) {
          Object.keys(errors).forEach((key) => {
            setError(key, {
              type: "server",
              message: errors[key],
            });
          });
        }

        return;
      }

      if (res?.success && res?.data?.data?.success) {
        toast.success("Component Item updated successfully");

        // Optionally, redirect or perform other actions after successful creation
        router.push(`/components/${item.componentId}/component-items`);
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Update Item Info" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={{ md: 4 }}>
            <Grid size={{ md: 12 }}>
              <Controller
                name="title"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    className="mb-4"
                    label="Title"
                    placeholder="title"
                    {...(errors.title && {
                      error: true,
                      helperText: errors.title.message,
                    })}
                  />
                )}
              />

              <Controller
                name="subtitle"
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    className="mb-4"
                    label="Subtitle"
                    placeholder="Subtitle"
                    {...(errors.subtitle && {
                      error: true,
                      helperText: errors.subtitle.message,
                    })}
                  />
                )}
              />


                            {/* Image */}
                            {/* <Controller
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
              
                                  {imagePreview && (
                                    <div className="mb-4 h-[100px] flex items-center">
                                      <img
                                        src={imagePreview || ""}
              
                                        className="max-h-[100px] rounded-md object-contain"
                                      />
                                    </div>
                                  )}
              
                                </div>
                              )}
                            /> */}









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
                    minRows={5}
                    className="mb-2"
                    label="Short Description"
                    placeholder="Description"
                    {...(errors.description && {
                      error: true,
                      helperText: errors.description.message,
                    })}
                  />
                )}
              />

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
                color="error"
                component={Link}
                href={`/components/${item.componentId}/component-items`}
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
