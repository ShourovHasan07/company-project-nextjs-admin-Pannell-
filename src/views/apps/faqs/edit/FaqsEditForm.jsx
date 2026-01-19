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

// Validation Schema
const schema = z
  .object({
    question: z.string().min(1, "Question field is required"),
    answer: z.string().min(1, "Answer field is required"),
    category: z.string().min(1, "Category field is required"),
    
   
    status: z.boolean().default(true),
  })
 

const EditForm = ({ tableData, FaqsDataByID}) => {
 

 

  


 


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
  question: FaqsDataByID?.question || "",
  answer: FaqsDataByID?.answer || "",
  category: FaqsDataByID?.faqCategoryId
    ? String(FaqsDataByID.faqCategoryId)
    : "",
  status: FaqsDataByID?.status ?? true,
},
  });

  //form submission
  const { data: session } = useSession();
  const token = session?.accessToken;

  const onSubmit = async (formData) => {
    setIsSubmitting(true);

    try {
      const form = new FormData();

      form.append("question", formData.question);
      form.append("answer", formData.answer);
      form.append("faqCategoryId", formData.category);
      form.append("status", formData.status.toString());

      const headerConfig = {
        headers: { "Content-Type": "multipart/form-data" },
      };

      const res = await pageApiHelper.put(`faqs/${FaqsDataByID.id}`, form, token, headerConfig);

      if (!res?.success && res?.status === 400) {
        const errors = res?.data?.data?.errors || {};

        Object.keys(errors).forEach((key) => {
          setError(key, { type: "server", message: errors[key] });
        });

        return;
      }

      if (res?.success && res?.data?.success) {
        toast.success("Faqs update  successfully");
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
    <ProtectedRouteURL actions={["create"]} subject="Faqs">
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
                      {tableData?.categories?.map((createcategoriesData) => (
                        <MenuItem key={createcategoriesData.id} value={String(createcategoriesData.id)}>
                          {createcategoriesData.name}
                        </MenuItem>
                      ))}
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
                  href={"/admins"}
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

export default EditForm;
