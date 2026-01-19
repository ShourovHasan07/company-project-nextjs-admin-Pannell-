"use client";

// React Imports
import { useEffect, useRef, useState } from "react";

import Link from "next/link";

// MUI Imports
import { useRouter } from "next/navigation";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import Button from "@mui/material/Button";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import MenuItem from "@mui/material/MenuItem";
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
    question: z.string().min(1, "Question field is required"),
    answer: z.string().min(1, "Answer field is required"),
    category: z.string().min(1, "Category field is required"),
    status: z.boolean().default(true),
  })


const CreateForm = ({ }) => {
  // Hooks
  const router = useRouter();

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const abortControllerRef = useRef(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      question: "",
      answer: "",
      category: "",
      status: true,
    },
  });

  //form submission
  const { data: session } = useSession();
  const token = session?.accessToken;

  useEffect(() => {
    const fetchCategories = async () => {
      // Cancel any previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();

      try {
        const result = await pageApiHelper.get(
          "faq-categories",
          { pageSize: 200 },
          token,
          {},
          abortControllerRef.current.signal,
        );

        if (result.success) {
          if (result?.data?.data?.categories) {
            setCategories(result?.data?.data?.categories);
          }
        }
      } catch (error) {
        //
      }
    };

    if (token) {
      fetchCategories();
    }
  }, [token]);

  const onSubmit = async (formData) => {
    setIsSubmitting(true);

    try {
      const form = new FormData();

      form.append("question", formData.question);
      form.append("answer", formData.answer);
      form.append("faqCategoryId", formData.category);
      form.append("status", formData.status.toString());

      const res = await pageApiHelper.post(`faqs`, form, token);

      if (!res?.success && res?.status === 400) {
        const errors = res?.data?.data?.errors || {};

        Object.keys(errors).forEach((key) => {
          setError(key, { type: "server", message: errors[key] });
        });

        return;
      }

      if (res?.success && res?.data?.success) {
        toast.success("Faq created successfully");
        reset();
        router.push("/faqs");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRouteURL actions={["create"]} subject="Faq">
      <Card>
        <CardHeader title="New Faq Info" />
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={{ md: 6 }}>
              <Grid size={{ md: 6 }}>
                <Controller
                  name="category"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      select
                      fullWidth
                      className="mb-4"
                      label="Category"
                      placeholder="Select Category"
                      {...(errors.category && {
                        error: true,
                        helperText: errors.category.message,
                      })}
                    >
                      {categories.length > 0 ? (
                        categories.map((category) => (
                          <MenuItem key={category.id} value={String(category.id)}>
                            {category.name}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem value="" disabled>
                          Loading categories...
                        </MenuItem>
                      )}
                    </CustomTextField>
                  )}
                />

                <Controller
                  name="question"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      className="mb-4"
                      label="Question"
                      placeholder="Question"
                      {...(errors.question && {
                        error: true,
                        helperText: errors.question.message,
                      })}
                    />
                  )}
                />

                <Controller
                  name="answer"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      multiline
                      minRows={6}
                      className="mb-4"
                      label="Answer"
                      placeholder="Answer"
                      {...(errors.answer && {
                        error: true,
                        helperText: errors.answer.message,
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
                  href="/faqs"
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
