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

const EditForm = ({ adminData,types  }) => {
  const fileInputRef = useRef(null); 


 //const  roles=adminData?.role

  // console.log("Admin Data in Edit WatchPlatformsEdit:", adminData);
   //console.log("Admin Data in Edit types:", types);



  // console.log("Admin Data in Edit roles:", roles);


  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);

   const [imagePreview, setImagePreview] = useState(adminData?.image || null);

  const { data: session } = useSession();



  const token = session?.accessToken;

  const {
    control,
    handleSubmit,
    setValue,   
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
    name: '',
    type_id: '', // initially empty
    status: true,
    image: null,
    numericId: '', 
  },
});

//  adminData loaded 
useEffect(() => {
  if (adminData) {
    setValue('name', adminData.name);
    setValue('type_id', adminData.type_id?._id || ''); // prefill type_id
    setValue('status', adminData.status ?? true);
    setImagePreview(adminData.image || null);
  }
}, [adminData, setValue]);


  // Handle file input change
  const handleImageChange = (files, onChange) => {
    if (!files?.[0]) return;
    onChange(files);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(files[0]);
  };






  // form submission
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

      const res = await pageApiHelper.put(`watchPlatforms/${adminData._id}`, form, token, headerConfig);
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

      if (res?.success) {
  toast.success("watchPlatforms updated successfully");
  router.push("/watchPlatforms");
}
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Watch Platform Info" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={{ md: 6 }}>
            <Grid size={{ md: 6 }}>


              {/* <Controller
                name="role"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    select
                    fullWidth
                    className="mb-4"
                    label="Role"
                    placeholder="Select Role"
                    {...(errors.role && {
                      error: true,
                      helperText: errors.role.message,
                    })}
                  >
                    {roles?.map((role) => (
                      <MenuItem key={role._id} value={role._id}>
                        {role.name}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              /> */}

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

            

              <Controller
  name="type_id"
  control={control}
  rules={{required: true }}
  render={({ field }) => (
    <CustomTextField
      {...field}
      select
      fullWidth
      className="mb-4"
      label="Type"
      placeholder="Select Type"
      {...(errors.type_id && {
        error: true,
        helperText: errors.type_id.message,
      })}
    >
      {types?.map((type) => (
        <MenuItem key={type._id} value={type._id}>
          {type.name}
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
                href={"/admins"}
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
