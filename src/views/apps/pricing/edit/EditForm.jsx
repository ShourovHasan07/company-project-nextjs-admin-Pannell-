"use client";

// React Imports
import { useState } from "react";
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

// ================= ZOD SCHEMA =================
const schema = z.object({
  title: z.string().min(1, "Title is required"),
  price: z.coerce.number().min(1, "Price is required"),
  time: z.coerce.number().min(1, "Time is required"),
  subtitle: z.string().optional(),
  status: z.boolean().default(false),
  mostPopular: z.boolean().default(false),
});

// ================= COMPONENT =================
const EditForm = ({ pricing }) => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: session } = useSession();
  const token = session?.accessToken;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: pricing?.title || "",
      price: pricing?.price || "",
      time: pricing?.time || "",
      subtitle: pricing?.subtitle || "",
      status: Boolean(pricing?.status),
      mostPopular: Boolean(pricing?.mostPopular),
    },
  });

  // ================= SUBMIT =================
  const onSubmit = async (formData) => {
    setIsSubmitting(true);

    try {
      const form = new FormData();
      form.append("title", formData.title);
      form.append("price", String(formData.price));
      form.append("time", String(formData.time));
      form.append("subtitle", formData.subtitle || "");
      form.append("status", String(formData.status));
      form.append("mostPopular", String(formData.mostPopular));

      const res = await pageApiHelper.put(
        `pricing/${pricing.id}`,
        form,
        token
      );

      if (res?.data?.success) {
        toast.success("Pricing updated successfully");
        router.push("/pricing");
      }
    } catch (error) {
      toast.error("Update failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ================= UI =================
  return (
    <Card>
      <CardHeader title="Pricing Info" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={6}>
            <Grid size={{ md: 6 }}>
              {/* TITLE */}
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Title"
                    className="mb-4"
                    error={!!errors.title}
                    helperText={errors.title?.message}
                  />
                )}
              />

              {/* PRICE */}
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    type="number"
                    fullWidth
                    label="Price"
                    className="mb-4"
                    error={!!errors.price}
                    helperText={errors.price?.message}
                  />
                )}
              />

              {/* TIME */}
              <Controller
                name="time"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    type="number"
                    fullWidth
                    label="Time"
                    className="mb-4"
                    error={!!errors.time}
                    helperText={errors.time?.message}
                  />
                )}
              />

              {/* SUBTITLE */}
              <Controller
                name="subtitle"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Subtitle"
                    className="mb-4"
                  />
                )}
              />

              {/* STATUS */}
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label="Active"
                  />
                )}
              />

              {/* MOST POPULAR */}
              <Controller
                name="mostPopular"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label="Most Popular"
                  />
                )}
              />
            </Grid>

            {/* BUTTONS */}
            <Grid size={{ xs: 12 }} className="flex gap-4 mt-4">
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
                href="/pricing"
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
