// "use client";
// import { useState, useEffect } from "react";
// import { 
//   Users, 
//   Search, 
//   Edit, 
//   Eye, 
//   UserPlus,
//   Mail,
//   Phone,
//   MapPin,
//   Calendar,
//   UserCheck,
//   UserX,
//   Save,
//   Trash2,
//   Camera,
//   ArrowLeft,
//   X,
//   Filter
// } from "lucide-react";

// export default function UserManagement() {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [searchTerm, setSearchTerm] = useState("");
//   const [roleFilter, setRoleFilter] = useState("");
//   const [statusFilter, setStatusFilter] = useState("");
  
//   // Modal states
//   const [showModal, setShowModal] = useState(false);
//   const [editingUser, setEditingUser] = useState(null);
//   const [imagePreview, setImagePreview] = useState(null);
//   const [imageFile, setImageFile] = useState(null);

//   // Form data
//   const [formData, setFormData] = useState({
//     full_name: "",
//     email: "",
//     phone: "",
//     role: "patient",
//     location: "",
//     doctor_id: "",
//     is_active: true
//   });

//   useEffect(() => {
//     loadUsers();
//   }, [roleFilter, statusFilter]);

//   const loadUsers = async () => {
//     try {
//       setLoading(true);
//       const params = new URLSearchParams();
//       if (roleFilter) params.append("role", roleFilter);
//       if (statusFilter) params.append("is_active", statusFilter);

//       const res = await fetch(`/api/edit?${params}`);
//       if (!res.ok) throw new Error("Failed to load users");
      
//       const data = await res.json();
//       setUsers(data.users || []);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const filteredUsers = users.filter(user =>
//     user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.phone?.includes(searchTerm)
//   );

//   const getRoleColor = (role) => {
//     const colors = {
//       admin: "bg-red-100 text-red-800 border-red-200",
//       doctor: "bg-blue-100 text-blue-800 border-blue-200",
//       receptionist: "bg-purple-100 text-purple-800 border-purple-200",
//       patient: "bg-green-100 text-green-800 border-green-200"
//     };
//     return colors[role] || "bg-gray-100 text-gray-800 border-gray-200";
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return "Never";
//     return new Date(dateString).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   const openModal = (user = null) => {
//     setEditingUser(user);
//     setError("");
//     setSuccess("");
    
//     if (user) {
//       // Edit mode
//       setFormData({
//         full_name: user.full_name || "",
//         email: user.email || "",
//         phone: user.phone || "",
//         role: user.role || "patient",
//         location: user.location || "",
//         doctor_id: user.doctor_id || "",
//         is_active: user.is_active === 1
//       });
//       setImagePreview(user.image_url || null);
//     } else {
//       // Create mode
//       setFormData({
//         full_name: "",
//         email: "",
//         phone: "",
//         role: "patient",
//         location: "",
//         doctor_id: "",
//         is_active: true
//       });
//       setImagePreview(null);
//     }
    
//     setImageFile(null);
//     setShowModal(true);
//   };

//   const closeModal = () => {
//     setShowModal(false);
//     setEditingUser(null);
//     setImagePreview(null);
//     setImageFile(null);
//   };

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//   };

//   const handleImageUpload = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       // Validate file type
//       if (!file.type.startsWith('image/')) {
//         setError("Please select a valid image file (JPG, PNG, WEBP)");
//         return;
//       }

//       // Validate file size (max 5MB)
//       if (file.size > 5 * 1024 * 1024) {
//         setError("Image size should be less than 5MB");
//         return;
//       }

//       setImageFile(file);
//       setError("");
      
//       // Create preview
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleRemoveImage = () => {
//     setImageFile(null);
//     setImagePreview(null);
//     const fileInput = document.getElementById('imageUpload');
//     if (fileInput) fileInput.value = '';
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       setSaving(true);
//       setError("");
//       setSuccess("");

//       const formDataToSend = new FormData();
//       formDataToSend.append("full_name", formData.full_name);
//       formDataToSend.append("email", formData.email);
//       formDataToSend.append("phone", formData.phone);
//       formDataToSend.append("role", formData.role);
//       formDataToSend.append("location", formData.location);
//       formDataToSend.append("doctor_id", formData.doctor_id);
//       formDataToSend.append("is_active", formData.is_active.toString());
      
//       if (imageFile) {
//         formDataToSend.append("image", imageFile);
//       }

//       const url = editingUser ? `/api/edit?id=${editingUser.user_id}` : '/api/edit';
//       const method = editingUser ? 'PUT' : 'POST';

//       const res = await fetch(url, {
//         method,
//         body: formDataToSend,
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.message || `Failed to ${editingUser ? 'update' : 'create'} user`);
//       }

//       setSuccess(`User ${editingUser ? 'updated' : 'created'} successfully!`);
//       await loadUsers();
      
//       setTimeout(() => {
//         closeModal();
//       }, 1500);

//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteUser = async (userId) => {
//     if (!confirm("Are you sure you want to delete this user?")) return;

//     try {
//       const res = await fetch(`/api/edit?id=${userId}`, {
//         method: 'DELETE'
//       });

//       if (!res.ok) throw new Error("Failed to delete user");
      
//       setSuccess("User deleted successfully!");
//       await loadUsers();
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Main Content */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
//               <p className="mt-1 text-sm text-gray-600">
//                 Manage all users in the system
//               </p>
//             </div>
//             <button
//               onClick={() => openModal()}
//               className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//             >
//               <UserPlus className="h-4 w-4 mr-2" />
//               Add User
//             </button>
//           </div>
//         </div>

//         {/* Filters and Search */}
//         <div className="mb-6 bg-white rounded-lg shadow p-4">
//           <div className="flex flex-col md:flex-row gap-4">
//             <div className="flex-1">
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search users by name, email, or phone..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 />
//               </div>
//             </div>
            
//             <select
//               value={roleFilter}
//               onChange={(e) => setRoleFilter(e.target.value)}
//               className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//             >
//               <option value="">All Roles</option>
//               <option value="admin">Admin</option>
//               <option value="doctor">Doctor</option>
//               <option value="receptionist">Receptionist</option>
//               <option value="patient">Patient</option>
//             </select>

//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//             >
//               <option value="">All Status</option>
//               <option value="true">Active</option>
//               <option value="false">Inactive</option>
//             </select>
//           </div>
//         </div>

//         {/* Users Grid */}
//         {loading ? (
//           <div className="flex justify-center items-center py-12">
//             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//           </div>
//         ) : error ? (
//           <div className="bg-red-50 border border-red-200 rounded-lg p-4">
//             <p className="text-red-800">{error}</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//             {filteredUsers.map((user) => (
//               <div key={user.user_id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
//                 {/* User Header */}
//                 <div className="p-4 border-b border-gray-200">
//                   <div className="flex items-center space-x-3">
//                     <div className="flex-shrink-0">
//                       {user.image_url ? (
//                         <img
//                           className="h-12 w-12 rounded-full object-cover"
//                           src={user.image_url}
//                           alt={user.full_name}
//                         />
//                       ) : (
//                         <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
//                           <Users className="h-6 w-6 text-gray-500" />
//                         </div>
//                       )}
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <p className="text-sm font-medium text-gray-900 truncate">
//                         {user.full_name}
//                       </p>
//                       <div className="flex items-center mt-1">
//                         <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRoleColor(user.role)}`}>
//                           {user.role}
//                         </span>
//                         <div className="ml-2">
//                           {user.is_active ? (
//                             <UserCheck className="h-4 w-4 text-green-500" />
//                           ) : (
//                             <UserX className="h-4 w-4 text-red-500" />
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* User Details */}
//                 <div className="p-4 space-y-2">
//                   <div className="flex items-center text-sm text-gray-600">
//                     <Mail className="h-4 w-4 mr-2 text-gray-400" />
//                     <span className="truncate">{user.email}</span>
//                   </div>
//                   <div className="flex items-center text-sm text-gray-600">
//                     <Phone className="h-4 w-4 mr-2 text-gray-400" />
//                     <span>{user.phone}</span>
//                   </div>
//                   {user.location && (
//                     <div className="flex items-center text-sm text-gray-600">
//                       <MapPin className="h-4 w-4 mr-2 text-gray-400" />
//                       <span className="truncate">{user.location}</span>
//                     </div>
//                   )}
//                   <div className="flex items-center text-sm text-gray-500">
//                     <Calendar className="h-4 w-4 mr-2 text-gray-400" />
//                     <span>Last login: {formatDate(user.last_login_at)}</span>
//                   </div>
//                 </div>

//                 {/* Actions */}
//                 <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-between">
//                   <button
//                     onClick={() => openModal(user)}
//                     className="inline-flex items-center text-sm text-green-600 hover:text-green-900"
//                   >
//                     <Edit className="h-4 w-4 mr-1" />
//                     Edit
//                   </button>
//                   <button
//                     onClick={() => deleteUser(user.user_id)}
//                     className="inline-flex items-center text-sm text-red-600 hover:text-red-900"
//                   >
//                     <Trash2 className="h-4 w-4 mr-1" />
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {!loading && filteredUsers.length === 0 && (
//           <div className="text-center py-12 bg-white rounded-lg shadow">
//             <Users className="mx-auto h-12 w-12 text-gray-400" />
//             <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
//             <p className="mt-1 text-sm text-gray-500">
//               {searchTerm || roleFilter || statusFilter 
//                 ? "Try adjusting your search or filters" 
//                 : "Get started by creating a new user"
//               }
//             </p>
//           </div>
//         )}
//       </div>

//       {/* Add/Edit User Modal */}
//       {showModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//           <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
//             {/* Modal Header */}
//             <div className="flex items-center justify-between p-6 border-b border-gray-200">
//               <h2 className="text-lg font-semibold text-gray-900">
//                 {editingUser ? 'Edit User' : 'Add New User'}
//               </h2>
//               <button
//                 onClick={closeModal}
//                 className="text-gray-400 hover:text-gray-600"
//               >
//                 <X className="h-5 w-5" />
//               </button>
//             </div>

//             {/* Modal Form */}
//             <form onSubmit={handleSubmit} className="p-6 space-y-4">
//               {/* Error/Success Messages */}
//               {error && (
//                 <div className="bg-red-50 border border-red-200 rounded-md p-3">
//                   <p className="text-red-800 text-sm">{error}</p>
//                 </div>
//               )}
//               {success && (
//                 <div className="bg-green-50 border border-green-200 rounded-md p-3">
//                   <p className="text-green-800 text-sm">{success}</p>
//                 </div>
//               )}

//               {/* Profile Picture */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Profile Picture
//                 </label>
//                 <div className="flex items-center space-x-4">
//                   <div className="relative">
//                     {imagePreview ? (
//                       <img
//                         src={imagePreview}
//                         alt="Profile preview"
//                         className="h-16 w-16 rounded-full object-cover border-2 border-gray-300"
//                       />
//                     ) : (
//                       <div className="h-16 w-16 rounded-full bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
//                         <Users className="h-6 w-6 text-gray-400" />
//                       </div>
//                     )}
//                     {imagePreview && (
//                       <button
//                         type="button"
//                         onClick={handleRemoveImage}
//                         className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
//                       >
//                         <X className="h-3 w-3" />
//                       </button>
//                     )}
//                   </div>
//                   <div>
//                     <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center">
//                       <Camera className="h-4 w-4 mr-2" />
//                       Choose Image
//                       <input
//                         id="imageUpload"
//                         type="file"
//                         accept="image/*"
//                         onChange={handleImageUpload}
//                         className="hidden"
//                       />
//                     </label>
//                     <p className="mt-1 text-xs text-gray-500">
//                       JPG, PNG, WEBP (Max 5MB)
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               {/* Form Fields */}
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Full Name *
//                   </label>
//                   <input
//                     type="text"
//                     name="full_name"
//                     value={formData.full_name}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Email *
//                   </label>
//                   <input
//                     type="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Phone *
//                   </label>
//                   <input
//                     type="tel"
//                     name="phone"
//                     value={formData.phone}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Role *
//                   </label>
//                   <select
//                     name="role"
//                     value={formData.role}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="patient">Patient</option>
//                     <option value="doctor">Doctor</option>
//                     <option value="receptionist">Receptionist</option>
//                     <option value="admin">Admin</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Location
//                   </label>
//                   <div className="relative">
//                     <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
//                     <input
//                       type="text"
//                       name="location"
//                       value={formData.location}
//                       onChange={handleInputChange}
//                       className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Doctor ID
//                   </label>
//                   <input
//                     type="number"
//                     name="doctor_id"
//                     value={formData.doctor_id}
//                     onChange={handleInputChange}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   />
//                 </div>

//                 <div className="flex items-center">
//                   <input
//                     type="checkbox"
//                     id="is_active"
//                     name="is_active"
//                     checked={formData.is_active}
//                     onChange={handleInputChange}
//                     className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
//                   />
//                   <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
//                     Active User
//                   </label>
//                 </div>
//               </div>

//               {/* Submit Buttons */}
//               <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
//                 <button
//                   type="button"
//                   onClick={closeModal}
//                   className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={saving}
//                   className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
//                 >
//                   {saving ? (
//                     <>
//                       <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                       Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Save className="h-4 w-4 mr-2" />
//                       {editingUser ? 'Update' : 'Create'} User
//                     </>
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
















"use client";
import { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Edit, 
  Eye, 
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  UserCheck,
  UserX,
  Save,
  Trash2,
  Camera,
  ArrowLeft,
  X,
  Filter
} from "lucide-react";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Form data
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "patient",
    location: "",
    doctor_id: "",
    is_active: true
  });

  useEffect(() => {
    loadUsers();
  }, [roleFilter, statusFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (roleFilter) params.append("role", roleFilter);
      if (statusFilter) params.append("is_active", statusFilter);

      const res = await fetch(`/api/edit?${params}`);
      if (!res.ok) throw new Error("Failed to load users");
      
      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone?.includes(searchTerm)
  );

  const getRoleColor = (role) => {
    const colors = {
      admin: "bg-red-100 text-red-800 border-red-200",
      doctor: "bg-blue-100 text-blue-800 border-blue-200",
      receptionist: "bg-purple-100 text-purple-800 border-purple-200",
      patient: "bg-green-100 text-green-800 border-green-200"
    };
    return colors[role] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const openModal = (user = null) => {
    setEditingUser(user);
    setError("");
    setSuccess("");
    
    if (user) {
      // Edit mode
      setFormData({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "patient",
        location: user.location || "",
        doctor_id: user.doctor_id || "",
        is_active: user.is_active === 1
      });
      setImagePreview(user.image_url || null);
    } else {
      // Create mode
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        role: "patient",
        location: "",
        doctor_id: "",
        is_active: true
      });
      setImagePreview(null);
    }
    
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setImagePreview(null);
    setImageFile(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError("Please select a valid image file (JPG, PNG, WEBP)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }

      setImageFile(file);
      setError("");
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    const fileInput = document.getElementById('imageUpload');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Validate required fields
      if (!formData.full_name.trim() || !formData.phone.trim()) {
        setError("Name and phone are required fields");
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append("full_name", formData.full_name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("role", formData.role);
      formDataToSend.append("location", formData.location);
      formDataToSend.append("doctor_id", formData.doctor_id);
      formDataToSend.append("is_active", formData.is_active.toString());
      
      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      const url = editingUser ? `/api/edit?id=${editingUser.user_id}` : '/api/edit';
      const method = editingUser ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: formDataToSend,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Failed to ${editingUser ? 'update' : 'create'} user`);
      }

      setSuccess(`User ${editingUser ? 'updated' : 'created'} successfully!`);
      await loadUsers();
      
      setTimeout(() => {
        closeModal();
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await fetch(`/api/edit?id=${userId}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error("Failed to delete user");
      
      setSuccess("User deleted successfully!");
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center text-black hover:text-gray-700 mr-4"
            >
              <ArrowLeft className="h-5 w-5 mr-1" />
              Back
            </button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-black">User Management</h1>
              <p className="mt-1 text-sm text-black">
                Manage all users in the system
              </p>
            </div>
            <button
              onClick={() => openModal()}
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add User
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black" />
                <input
                  type="text"
                  placeholder="Search users by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                />
              </div>
            </div>
            
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="receptionist">Receptionist</option>
              <option value="patient">Patient</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {/* Users Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredUsers.map((user) => (
              <div key={user.user_id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                {/* User Header */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {user.image_url ? (
                        <img
                          className="h-12 w-12 rounded-full object-cover"
                          src={user.image_url}
                          alt={user.full_name}
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="h-6 w-6 text-black" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-black truncate">
                        {user.full_name}
                      </p>
                      <div className="flex items-center mt-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                        <div className="ml-2">
                          {user.is_active ? (
                            <UserCheck className="h-4 w-4 text-green-500" />
                          ) : (
                            <UserX className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Details */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center text-sm text-black">
                    <Mail className="h-4 w-4 mr-2 text-black" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-black">
                    <Phone className="h-4 w-4 mr-2 text-black" />
                    <span>{user.phone}</span>
                  </div>
                  {user.location && (
                    <div className="flex items-center text-sm text-black">
                      <MapPin className="h-4 w-4 mr-2 text-black" />
                      <span className="truncate">{user.location}</span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-black">
                    <Calendar className="h-4 w-4 mr-2 text-black" />
                    <span>Last login: {formatDate(user.last_login_at)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-between">
                  <button
                    onClick={() => openModal(user)}
                    className="inline-flex items-center text-sm text-green-600 hover:text-green-900"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => deleteUser(user.user_id)}
                    className="inline-flex items-center text-sm text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Users className="mx-auto h-12 w-12 text-black" />
            <h3 className="mt-2 text-sm font-medium text-black">No users found</h3>
            <p className="mt-1 text-sm text-black">
              {searchTerm || roleFilter || statusFilter 
                ? "Try adjusting your search or filters" 
                : "Get started by creating a new user"
              }
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-black">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h2>
              <button
                onClick={closeModal}
                className="text-black hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Error/Success Messages */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
              {success && (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <p className="text-green-800 text-sm">{success}</p>
                </div>
              )}

              {/* Profile Picture */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Profile Picture
                </label>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile preview"
                        className="h-16 w-16 rounded-full object-cover border-2 border-gray-300"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-full bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
                        <Users className="h-6 w-6 text-black" />
                      </div>
                    )}
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-medium text-black hover:bg-gray-50 flex items-center">
                      <Camera className="h-4 w-4 mr-2" />
                      Choose Image
                      <input
                        id="imageUpload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="mt-1 text-xs text-black">
                      JPG, PNG, WEBP (Max 5MB)
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                  >
                    <option value="patient">Patient</option>
                    {/* <option value="doctor">Doctor</option> */}
                    <option value="receptionist">Receptionist</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                    />
                  </div>
                </div>

                {/* <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Doctor ID
                  </label>
                  <input
                    type="number"
                    name="doctor_id"
                    value={formData.doctor_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
                  />
                </div> */}

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_active" className="ml-2 block text-sm text-black">
                    Active User
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-black bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {editingUser ? 'Update' : 'Create'} User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}