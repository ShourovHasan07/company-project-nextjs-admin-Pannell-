import { NextResponse } from "next/server";

import routeApiHelper from "@/utils/routeApiHelper";

// view Data GET request
export async function GET(request, { params }) {
  const token = request.headers.get("authorization");

  if (!token) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: "Authorization header is missing",
      },
      { status: 401 },
    );
  }

  const { id } = await params;

  try {
    const result = await routeApiHelper.get(`watchPlatforms/${id}`, {}, token);

    if (result.success) {
      return NextResponse.json(
        {
          success: true,
          data: result.data,
          message: "watchPlatforms fetched successfully",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { success: false, data: [], message: "watchPlatforms not found   " },
      { status: 404 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        data: [],
        message: "Internal server error",
        error: error.message,
      },
      { status: 500 },
    );
  }
}

//Edit admin
export async function PUT(request, { params }) {
  const token = request.headers.get("authorization");

  if (!token) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: "Authorization header is missing",
      },
      { status: 401 },
    );
  }

  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Invalid watchPlatforms ID" },
        { status: 400 },
      );
    }

    const incomingFormData = await request.formData();

    const outgoingFormData = new FormData();

    for (const [key, value] of incomingFormData.entries()) {
      outgoingFormData.append(key, value);
    }

    let headerConfig = {};

    if (incomingFormData.has("image")) {
      headerConfig = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
    }

    // Call backend API
    const response = await routeApiHelper.put(
      `watchPlatforms/${id}`,
      outgoingFormData,
      token,
      headerConfig,
    );

    if (!response.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Backend update failed",
          data: response.data,
        },
        { status: response.status || 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: response.data,
        message: "watchPlatforms updated successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: error?.message,
      },
      { status: 500 },
    );
  }
}

//Delete watchPlatforms
export async function DELETE(request, { params }) {
  const token = request.headers.get("authorization");

  if (!token) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: "Authorization header is missing",
      },
      { status: 401 },
    );
  }

  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Invalid watchPlatforms ID" },
        { status: 400 },
      );
    }

    const result = await routeApiHelper.delete(`watchPlatforms/${id}`, token);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "watchPlatforms not found or deletion failed" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result,
        message: result?.message || "watchPlatforms deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
