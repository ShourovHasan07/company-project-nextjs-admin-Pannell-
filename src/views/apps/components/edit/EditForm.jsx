"use client";

// React Imports
import { useRef, useState, useEffect } from "react";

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
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";

// Components Imports
import CustomTextField from "@core/components/mui/TextField";
import pageApiHelper from "@/utils/pageApiHelper";

// ZOD Schema
const schema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional().default(""),
  preTitle: z.string().optional().default(""),
  description: z.string().optional().default(""),
  image: z
    .any()
    .optional()
    .refine(
      (file) =>
        !file || (file instanceof FileList && file.length > 0),
      { message: "Image is required" }
    ),
});

const EditForm = ({ comp, setData }) => {
  const fileInputRef = useRef(null);
  const router = useRouter();
  const { data: session } = useSession();
  const token = session?.accessToken;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(comp?.image || null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: comp?.title || "",
      subtitle: comp?.subtitle || "",
      preTitle: comp?.preTitle || "",
      description: comp?.description || "",
      image: null,
    },
  });


  useEffect(() => {
    setImagePreview(comp?.image || null);
    reset({
      title: comp?.title || "",
      subtitle: comp?.subtitle || "",
      preTitle: comp?.preTitle || "",
      description: comp?.description || "",
      image: null,
    });
  }, [comp, reset]);

  // Handle file input change
  const handleImageChange = (files, onChange) => {
    if (!files?.[0]) return;
    onChange(files);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(files[0]);
  };

  // Form submission
  const onSubmit = async (formData) => {
    setIsSubmitting(true);

    try {
      // Create FormData for multipart/form-data
      const fd = new FormData();
      fd.append("title", formData.title.trim());
      fd.append("subtitle", formData.subtitle?.trim() || "");
      fd.append("preTitle", formData.preTitle?.trim() || "");
      fd.append("description", formData.description?.trim() || "");

      // Append image if selected
      if (formData.image?.[0]) {
        fd.append("image", formData.image[0]);
      }

      const headerConfig = {
        headers: {
          Authorization: `Bearer ${token}`,
          // Content-Type will be automatically set to multipart/form-data by Axios
        },
      };

      const response = await pageApiHelper.put(
        `components/${comp.id}`,
        fd,
        token,
        headerConfig
      );

      if (response?.data?.success) {
        toast.success("Component updated successfully");

        // Update local state if needed
        if (setData) {
          setData((prev) =>
            prev.map((c) =>
              c.id === comp.id ? { ...c, ...response.data.component } : c
            )
          );
        }

        router.push("/components");
      } else {
        toast.error(response?.data?.message || "Update failed");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Edit Component" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            <Grid size={{ md: 12 }}>
              {/* Title */}
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Title"
                    error={!!errors.title}
                    helperText={errors.title?.message}
                    className="mb-4"
                  />
                )}
              />

              {/* PreTitle */}
              <Controller
                name="preTitle"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Pre Title"
                    error={!!errors.preTitle}
                    helperText={errors.preTitle?.message}
                    className="mb-4"
                  />
                )}
              />

              {/* Subtitle */}
              <Controller
                name="subtitle"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Subtitle"
                    error={!!errors.subtitle}
                    helperText={errors.subtitle?.message}
                    className="mb-4"
                  />
                )}
              />

              {/* Image */}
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
              />

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Description"
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    className="mb-4"
                    multiline
                    minRows={6}
                  />
                )}
              />

              {/* Buttons */}
              <Grid size={{ xs: 12 }} className="flex gap-2 mt-4">
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
                <Button
                  variant="tonal"
                  color="error"
                  component={Link}
                  href={"/components"}
                >
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};

export default EditForm;
