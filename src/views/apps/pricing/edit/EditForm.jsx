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

// Zod Imports

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  price: z.coerce.number().min(1, "Price is required"),
  time: z.coerce.number().min(1, "Time is required"),
  subtitle: z.string().optional(),
  status: z.boolean(),
  mostPopular: z.boolean(),
});



const EditForm = ({ pricing }) => {


 // console.log('priceing props,:',pricing)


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
      ...pricing,
      mostPopular: pricing?.mostPopular || "",
    },
  });

  // form submission
const onSubmit = async (formData) => {
  setIsSubmitting(true);

  try {
    const form = new FormData();

    form.append("title", formData.title);
    form.append("price", formData.price.toString());
    form.append("time", formData.time.toString());
    form.append("subtitle", formData.subtitle || "");
    form.append("mostPopular", formData.mostPopular ? "true" : "false");
    form.append("status", formData.status ? "true" : "false");

    const res = await pageApiHelper.put(
      `pricing/${pricing.id}`,
      form,
      token
    );

    if (res?.data?.success) {
      toast.success("Pricing updated successfully");
      router.push("/pricing");
    }
  } catch (err) {
    toast.error("Update failed");
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <Card>
      <CardHeader title="Pricing Info" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={{ md: 6 }}>
            <Grid size={{ md: 6 }}>
             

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
                    placeholder="Title"
                    {...(errors.name && {
                      error: true,
                      helperText: errors.name.message,
                    })}
                  />
                )}
              />
              <Controller
                name="price"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    className="mb-4"
                    label="Price"
                    placeholder="price"
                    {...(errors.name && {
                      error: true,
                      helperText: errors.name.message,
                    })}
                  />
                )}
              />

              <Controller
                name="time"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    
                    className="mb-4"
                    label="Time"
                    placeholder="Time"
                    {...(errors.email && {
                      error: true,
                      helperText: errors.email.message,
                    })}
                  />
                )}
              />

              {/* <Controller
                name="mostPopular"
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    className="mb-4"
                    label="mostPopular"
                    placeholder="mostPopular"
                    {...(errors.phone && {
                      error: true,
                      helperText: errors.mostPopular.message,
                    })}
                  />
                )}
              /> */}

              <Controller
                name="subtitle"
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    className="mb-4"
                    label="subtitle"
                    placeholder="subtitle"
                    {...(errors.phone && {
                      error: true,
                      helperText: errors.subtitle.message,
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

             <Controller
                name="mostPopular"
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
                      label="MostPopular"
                    />
                  );
                }}
              />




            </Grid>

            <Grid size={{ md: 6 }}></Grid>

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
                href={"/pricing"}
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
