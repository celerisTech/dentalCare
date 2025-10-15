
// "use client";
// import { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import toast, { Toaster } from "react-hot-toast";
// import { useRouter } from "next/navigation";
// import Header from "../components/Header";

// export default function SignupPage() {
//   const router = useRouter();
//   const [step, setStep] = useState(1); // 1 = details, 2 = OTP
//   const [loading, setLoading] = useState(false);
//   const [otpInputs, setOtpInputs] = useState(["", "", "", ""]);
//   const otpRefs = useRef([]);
//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     otp: "",
//   });

//   // Initialize OTP refs
//   useEffect(() => {
//     otpRefs.current = otpRefs.current.slice(0, 4);
//   }, []);

//   const handleChange = (e) => {
//     setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
//   };

//   // OTP Auto-fill handling
//   const handleOtpChange = (index, value) => {
//     if (!/^\d?$/.test(value)) return; // Only allow numbers

//     const newOtpInputs = [...otpInputs];
//     newOtpInputs[index] = value;
//     setOtpInputs(newOtpInputs);

//     // Auto-focus next input
//     if (value && index < 3) {
//       otpRefs.current[index + 1]?.focus();
//     }

//     // Update form.otp
//     const otpValue = newOtpInputs.join("");
//     setForm((prev) => ({ ...prev, otp: otpValue }));
//   };

//   const handleKeyDown = (index, e) => {
//     if (e.key === "Backspace" && !otpInputs[index] && index > 0) {
//       otpRefs.current[index - 1]?.focus();
//     }
//   };

//   const handlePaste = (e) => {
//     e.preventDefault();
//     const pastedData = e.clipboardData.getData("text").slice(0, 4); // 4 digits now
//     if (/^\d+$/.test(pastedData)) {
//       const pastedArray = pastedData.split("");
//       const newOtpInputs = [...otpInputs];
//       pastedArray.forEach((digit, index) => {
//         if (index < 4) newOtpInputs[index] = digit; // 4 digits limit
//       });
//       setOtpInputs(newOtpInputs);
//       setForm((prev) => ({ ...prev, otp: newOtpInputs.join("") }));

//       // Focus the next empty input or last input
//       const nextIndex = Math.min(pastedData.length, 3); // last index is 3
//       otpRefs.current[nextIndex]?.focus();
//     }
//   };

//   // Email validation
//   const isValidEmail = (email) => {
//     if (!email) return true; // Email is optional
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   // Phone validation
//   const isValidPhone = (phone) => {
//     return phone.length === 10 && /^\d+$/.test(phone);
//   };

//   // Step 1: Check phone, send OTP
//   const handleSendOtp = async () => {
//     // Validate required fields
//     if (!form.firstName.trim()) {
//       return toast.error("First name is required");
//     }
    
//     if (!form.phone.trim()) {
//       return toast.error("Phone number is required");
//     }

//     // Validate phone format
//     if (!isValidPhone(form.phone)) {
//       return toast.error("Please enter a valid 10-digit phone number");
//     }

//     // Validate email if provided
//     if (form.email && !isValidEmail(form.email)) {
//       return toast.error("Please enter a valid email address");
//     }

//     setLoading(true);

//     try {
//       // 1️⃣ Check if phone already exists
//       const checkRes = await axios.post("/api/users/check-phone", { mobile: form.phone.trim() });
//       if (checkRes.data.exists) {
//         toast.error("Mobile already registered. Please login.");
//         return;
//       }

//       // 2️⃣ Send OTP
//       const otpRes = await axios.post("/api/users/send-otp", { mobile: form.phone.trim() });
//       if (otpRes.data.success) {
//         toast.success("OTP sent successfully!");
//         setStep(2);
//       } else {
//         toast.error(otpRes.data.error || "Failed to send OTP");
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Error sending OTP");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Step 2: Verify OTP and register
//   const handleVerifyOtp = async () => {
//     if (!form.phone.trim()) return toast.error("Phone number missing");
//     if (form.otp.length !== 4) return toast.error("Enter complete 4-digit OTP");
//     setLoading(true);

//     try {
//       // Verify OTP
//       const verifyRes = await axios.post("/api/users/verify-otp", {
//         mobile: form.phone.trim(),
//         otp: form.otp.trim(),
//       });

//       if (verifyRes.data.success && verifyRes.data.otpVerified) {
//         toast.success("OTP verified! Registering user...");

//         // Signup user
//         const signupRes = await axios.post("/api/users/signup", {
//           firstName: form.firstName.trim(),
//           lastName: form.lastName?.trim() || null, // optional
//           email: form.email?.trim() || null, // optional
//           phone: form.phone.trim(),
//         });

//         if (signupRes.data.success) {
//           toast.success("Signup successful! Redirecting to login...");
//           // Redirect immediately after toast
//           router.push("/login");
//         } else {
//           toast.error(signupRes.data.error || "Signup failed");
//         }
//       } else {
//         toast.error(verifyRes.data.error || "Invalid OTP");
//       }
//     } catch (err) {
//       console.error(err.response?.data || err);
//       toast.error(err.response?.data?.error || "OTP verification failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div>
//       <Header />
//       <div className="min-h-screen flex items-center justify-center p-4 bg-[url('/bg2.JPG')]">
//       <Toaster 
//         position="top-center"
//         toastOptions={{
//           duration: 4000,
//           style: {
//             background: '#363636',
//             color: '#fff',
//           },
//         }}
//       />
      
//       <div className="bg-white shadow-2xl rounded-3xl p-6 md:p-8 w-full max-w-md border border-blue-100">
//         {/* Medical Branding */}
//         <div className="text-center mb-6">
//           <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
//             <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
//             </svg>
//           </div>
//           <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
//             {step === 1 ? "Create Account" : "Verify OTP"}
//           </h2>
//           <p className="text-gray-600 mt-2 text-sm md:text-base">
//             {step === 1 ? "Join our medical community" : "Enter verification code"}
//           </p>
//         </div>

//         {step === 1 ? (
//           <div className="space-y-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   First Name <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   name="firstName"
//                   placeholder="John"
//                   value={form.firstName}
//                   onChange={handleChange}
//                   className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Last Name
//                 </label>
//                 <input
//                   type="text"
//                   name="lastName"
//                   placeholder="Doe"
//                   value={form.lastName}
//                   onChange={handleChange}
//                   className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Email
//               </label>
//               <input
//                 type="email"
//                 name="email"
//                 placeholder="john.doe@example.com"
//                 value={form.email}
//                 onChange={handleChange}
//                 className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
//               />
//               {form.email && !isValidEmail(form.email) && (
//                 <p className="text-red-500 text-xs mt-1">Please enter a valid email address</p>
//               )}
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Phone Number <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="tel"
//                 name="phone"
//                 placeholder="9876543210"
//                 value={form.phone}
//                 onChange={(e) => {
//                   const value = e.target.value.replace(/\D/g, ""); // remove non-digits
//                   if (value.length <= 10) setForm({ ...form, phone: value });
//                 }}
//                 className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
//                 required
//               />
//               {form.phone && !isValidPhone(form.phone) && (
//                 <p className="text-red-500 text-xs mt-1">Please enter a valid 10-digit phone number</p>
//               )}
//             </div>

//             <button
//               onClick={handleSendOtp}
//               disabled={loading || !form.firstName.trim() || !form.phone.trim() || !isValidPhone(form.phone) || (form.email && !isValidEmail(form.email))}
//               className="w-full bg-gradient-to-r from-blue-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-blue-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {loading ? (
//                 <span className="flex items-center justify-center">
//                   <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Processing...
//                 </span>
//               ) : (
//                 "Send OTP"
//               )}
//             </button>

//             <p className="text-center mt-4 text-sm text-gray-600">
//               Already have an account?{" "}
//               <span
//                 onClick={() => router.push("/login")}
//                 className="text-blue-600 cursor-pointer font-semibold hover:text-blue-700 underline transition-colors duration-200"
//               >
//                 Login here
//               </span>
//             </p>

//             <div className="text-xs text-gray-500 text-center">
//               <p>Fields marked with <span className="text-red-500">*</span> are required</p>
//             </div>
//           </div>
//         ) : (
//           <div className="space-y-6">
//             <div className="text-center">
//               <p className="text-gray-600 mb-2">We sent a verification code to</p>
//               <p className="font-semibold text-gray-800">{form.phone}</p>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
//                 Enter 4-digit OTP
//               </label>
//               <div className="flex justify-center space-x-2 md:space-x-3" onPaste={handlePaste}>
//                 {otpInputs.map((digit, index) => (
//                   <input
//                     key={index}
//                     ref={(el) => (otpRefs.current[index] = el)}
//                     type="text"
//                     inputMode="numeric"
//                     maxLength="1"
//                     value={digit}
//                     onChange={(e) => handleOtpChange(index, e.target.value)}
//                     onKeyDown={(e) => handleKeyDown(index, e)}
//                     className="w-12 h-12 md:w-14 md:h-14 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
//                     autoComplete="one-time-code"
//                   />
//                 ))}
//               </div>
//             </div>

//             <div className="space-y-3">
//               <button
//                 onClick={handleVerifyOtp}
//                 disabled={loading || form.otp.length !== 4}
//                 className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-green-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {loading ? (
//                   <span className="flex items-center justify-center">
//                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Verifying...
//                   </span>
//                 ) : (
//                   "Verify OTP"
//                 )}
//               </button>

//               <button
//                 onClick={handleSendOtp}
//                 disabled={loading}
//                 className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-xl font-semibold hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 Resend OTP
//               </button>

//               <button
//                 onClick={() => setStep(1)}
//                 className="w-full text-gray-600 p-3 rounded-xl font-semibold hover:text-gray-800 transition-all duration-200 hover:bg-gray-50"
//               >
//                 ← Back to Details
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//     </div>
//   );
// }























"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Header from "../components/Header";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = details, 2 = OTP
  const [loading, setLoading] = useState(false);
  const [otpInputs, setOtpInputs] = useState(["", "", "", ""]);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const otpRefs = useRef([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    otp: "",
    location: "",
  });

  // Initialize OTP refs
  useEffect(() => {
    otpRefs.current = otpRefs.current.slice(0, 4);
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error("Please select a valid image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('imageUpload');
    if (fileInput) fileInput.value = '';
  };

  // OTP Auto-fill handling
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // Only allow numbers

    const newOtpInputs = [...otpInputs];
    newOtpInputs[index] = value;
    setOtpInputs(newOtpInputs);

    // Auto-focus next input
    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }

    // Update form.otp
    const otpValue = newOtpInputs.join("");
    setForm((prev) => ({ ...prev, otp: otpValue }));
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpInputs[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4); // 4 digits now
    if (/^\d+$/.test(pastedData)) {
      const pastedArray = pastedData.split("");
      const newOtpInputs = [...otpInputs];
      pastedArray.forEach((digit, index) => {
        if (index < 4) newOtpInputs[index] = digit; // 4 digits limit
      });
      setOtpInputs(newOtpInputs);
      setForm((prev) => ({ ...prev, otp: newOtpInputs.join("") }));

      // Focus the next empty input or last input
      const nextIndex = Math.min(pastedData.length, 3); // last index is 3
      otpRefs.current[nextIndex]?.focus();
    }
  };

  // Email validation
  const isValidEmail = (email) => {
    if (!email) return true; // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Phone validation
  const isValidPhone = (phone) => {
    return phone.length === 10 && /^\d+$/.test(phone);
  };

  // Step 1: Check phone, send OTP
  const handleSendOtp = async () => {
    // Validate required fields
    if (!form.firstName.trim()) {
      return toast.error("First name is required");
    }
    
    if (!form.phone.trim()) {
      return toast.error("Phone number is required");
    }

    // Validate phone format
    if (!isValidPhone(form.phone)) {
      return toast.error("Please enter a valid 10-digit phone number");
    }

    // Validate email if provided
    if (form.email && !isValidEmail(form.email)) {
      return toast.error("Please enter a valid email address");
    }

    setLoading(true);

    try {
      // 1️⃣ Check if phone already exists
      const checkRes = await axios.post("/api/users/check-phone", { mobile: form.phone.trim() });
      if (checkRes.data.exists) {
        toast.error("Mobile already registered. Please login.");
        return;
      }

      // 2️⃣ Send OTP
      const otpRes = await axios.post("/api/users/send-otp", { mobile: form.phone.trim() });
      if (otpRes.data.success) {
        toast.success("OTP sent successfully!");
        setStep(2);
      } else {
        toast.error(otpRes.data.error || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and register
  const handleVerifyOtp = async () => {
    if (!form.phone.trim()) return toast.error("Phone number missing");
    if (form.otp.length !== 4) return toast.error("Enter complete 4-digit OTP");
    setLoading(true);

    try {
      // Verify OTP
      const verifyRes = await axios.post("/api/users/verify-otp", {
        mobile: form.phone.trim(),
        otp: form.otp.trim(),
      });

      if (verifyRes.data.success && verifyRes.data.otpVerified) {
        toast.success("OTP verified! Registering user...");

        // Create FormData to handle file upload
        const formData = new FormData();
        formData.append("firstName", form.firstName.trim());
        formData.append("lastName", form.lastName?.trim() || "");
        formData.append("email", form.email?.trim() || "");
        formData.append("phone", form.phone.trim());
        formData.append("location", form.location?.trim() || "");
        
        if (imageFile) {
          formData.append("image", imageFile);
        }

        // Signup user
        const signupRes = await axios.post("/api/users/signup", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (signupRes.data.success) {
          toast.success("Signup successful! Redirecting to login...");
          // Redirect immediately after toast
          router.push("/login");
        } else {
          toast.error(signupRes.data.error || "Signup failed");
        }
      } else {
        toast.error(verifyRes.data.error || "Invalid OTP");
      }
    } catch (err) {
      console.error(err.response?.data || err);
      toast.error(err.response?.data?.error || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header />
      <div className="min-h-screen flex items-center justify-center p-4 bg-[url('/bg2.JPG')]">
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      
      <div className="bg-white shadow-2xl rounded-3xl p-6 md:p-8 w-full max-w-md border border-blue-100">
        {/* Medical Branding */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
            </svg>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
            {step === 1 ? "Create Account" : "Verify OTP"}
          </h2>
          <p className="text-gray-600 mt-2 text-sm md:text-base">
            {step === 1 ? "Join our medical community" : "Enter verification code"}
          </p>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            {/* Image Upload Section */}
            <div className="text-center">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Profile Picture (Optional)
              </label>
              <div className="flex flex-col items-center space-y-3">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Profile preview"
                      className="w-24 h-24 rounded-full object-cover border-4 border-blue-100 shadow-md"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                )}
                <label className="cursor-pointer bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
                  Choose Image
                  <input
                    id="imageUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500">JPEG, PNG, WEBP (Max 5MB)</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  placeholder="John"
                  value={form.firstName}
                  onChange={handleChange}
                  className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={handleChange}
                  className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="john.doe@example.com"
                value={form.email}
                onChange={handleChange}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
              />
              {form.email && !isValidEmail(form.email) && (
                <p className="text-red-500 text-xs mt-1">Please enter a valid email address</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                placeholder="9876543210"
                value={form.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, ""); // remove non-digits
                  if (value.length <= 10) setForm({ ...form, phone: value });
                }}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
                required
              />
              {form.phone && !isValidPhone(form.phone) && (
                <p className="text-red-500 text-xs mt-1">Please enter a valid 10-digit phone number</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location (Optional)
              </label>
              <input
                type="text"
                name="location"
                placeholder="Enter your location"
                value={form.location}
                onChange={handleChange}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
              />
            </div>

            <button
              onClick={handleSendOtp}
              disabled={loading || !form.firstName.trim() || !form.phone.trim() || !isValidPhone(form.phone) || (form.email && !isValidEmail(form.email))}
              className="w-full bg-gradient-to-r from-blue-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-blue-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                "Send OTP"
              )}
            </button>

            <p className="text-center mt-4 text-sm text-gray-600">
              Already have an account?{" "}
              <span
                onClick={() => router.push("/login")}
                className="text-blue-600 cursor-pointer font-semibold hover:text-blue-700 underline transition-colors duration-200"
              >
                Login here
              </span>
            </p>

            <div className="text-xs text-gray-500 text-center">
              <p>Fields marked with <span className="text-red-500">*</span> are required</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-gray-600 mb-2">We sent a verification code to</p>
              <p className="font-semibold text-gray-800">{form.phone}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                Enter 4-digit OTP
              </label>
              <div className="flex justify-center space-x-2 md:space-x-3" onPaste={handlePaste}>
                {otpInputs.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 md:w-14 md:h-14 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-800"
                    autoComplete="one-time-code"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleVerifyOtp}
                disabled={loading || form.otp.length !== 4}
                className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 rounded-xl font-semibold hover:from-green-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </span>
                ) : (
                  "Verify OTP"
                )}
              </button>

              <button
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-xl font-semibold hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Resend OTP
              </button>

              <button
                onClick={() => setStep(1)}
                className="w-full text-gray-600 p-3 rounded-xl font-semibold hover:text-gray-800 transition-all duration-200 hover:bg-gray-50"
              >
                ← Back to Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}