import { NextResponse } from "next/server";

import routeApiHelper from "@/utils/routeApiHelper";

export async function POST(request, { params }) {
  const token = request.headers.get("authorization");

  const { id, pid } = await params;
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
    const result = await routeApiHelper.post(
      `expert-payouts/${id}/payments/${pid}/disburse`,
      {},
      token,
    );

    if (result.success) {
      return NextResponse.json(
        {
          success: true,
          payment: result?.data?.payment,
          message: result?.data?.message || "Disbursement successfully",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { success: false, payment: [], message: result.data?.message || "Disbursement failed" },
      { status: result.status },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        payment: [],
        message: "Internal server error",
        error: error.message,
      },
      { status: 500 },
    );
  }
}
