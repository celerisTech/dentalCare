// import { NextResponse } from "next/server";

// export async function POST(request) {
//   const { mobile } = await request.json();

//   if (!mobile) {
//     const res = NextResponse.json(
//       { error: "Mobile number is required" },
//       { status: 400 }
//     );
//     res.headers.set("Cache-Control", "no-store");
//     return res;
//   }

//   try {
//     const response = await fetch("https://control.msg91.com/api/v5/otp", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         authkey: process.env.MSG91_AUTH_KEY,
//       },
//       body: JSON.stringify({
//         template_id: process.env.MSG91_TEMPLATE_ID,
//         mobile: `91${mobile}`, // Mobile without '+'
//       }),
//     });

//     const data = await response.json();

//     if (data.type === "success") {
//       const res = NextResponse.json({
//         success: true,
//         message: "OTP sent successfully!",
//       });
//       res.headers.set("Cache-Control", "no-store");
//       return res;
//     } else {
//       const res = NextResponse.json(
//         { success: false, error: data.message || "Failed to send OTP" },
//         { status: 400 }
//       );
//       res.headers.set("Cache-Control", "no-store");
//       return res;
//     }
//   } catch (error) {
//     console.error("Send OTP error:", error);
//     return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
//   }
// }
import { NextResponse } from "next/server";

export async function POST(request) {
  const { mobile } = await request.json();

  if (!mobile) {
    return NextResponse.json({ error: "Mobile is required" }, { status: 400 });
  }

  try {
    const response = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authkey: process.env.MSG91_AUTH_KEY,
      },
      body: JSON.stringify({
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: `91${mobile}`,
      }),
    });

    const data = await response.json();

    if (data.type === "success") {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: data.message || "Failed to send OTP" }, { status: 400 });
    }
  } catch (err) {
    console.error("Send OTP error:", err);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}
